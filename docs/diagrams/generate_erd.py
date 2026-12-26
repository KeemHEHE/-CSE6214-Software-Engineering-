"""Draws the EcoBin MMU entity relationship diagram (Section 4.1) in crow's-foot notation.
Run: python3 generate_erd.py  then  rsvg-convert -z 2 erd-diagram.svg -o erd-diagram.png
"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ENTITIES = {  # name: [(column, type, keys, note)]
    'USER': [
        ('user_id', 'int', 'PK', ''),
        ('name', 'varchar', '', ''),
        ('email', 'varchar', 'UK', ''),
        ('password_hash', 'varchar', '', ''),
        ('phone', 'varchar', '', ''),
        ('role', 'enum', '', 'STUDENT_STAFF, WORKER, OFFICER, ADMIN'),
        ('status', 'enum', '', 'PENDING, ACTIVE, LOCKED, INACTIVE'),
        ('failed_logins', 'int', '', ''),
        ('locked_until', 'datetime', '', 'nullable'),
        ('verify_token_hash', 'varchar', '', 'nullable'),
        ('reset_token_hash', 'varchar', '', 'nullable'),
        ('reset_expires_at', 'datetime', '', 'nullable'),
        ('email_notify', 'boolean', '', ''),
        ('created_at', 'datetime', '', ''),
    ],
    'RECYCLING_POINT': [
        ('point_id', 'int', 'PK', ''),
        ('name', 'varchar', '', ''),
        ('building', 'varchar', '', ''),
        ('area_description', 'varchar', '', ''),
        ('latitude', 'decimal', '', ''),
        ('longitude', 'decimal', '', ''),
        ('is_active', 'boolean', '', ''),
    ],
    'BIN': [
        ('bin_id', 'int', 'PK', ''),
        ('point_id', 'int', 'FK', ''),
        ('waste_type', 'enum', '', 'PAPER, PLASTIC, METAL, GLASS, EWASTE, GENERAL'),
        ('capacity_litres', 'int', '', ''),
        ('fill_status', 'enum', '', 'EMPTY, HALF, FULL, OVERFLOWING, DAMAGED'),
        ('qr_code', 'varchar', 'UK', ''),
        ('last_emptied_at', 'datetime', '', 'nullable'),
        ('is_active', 'boolean', '', ''),
    ],
    'WASTE_REPORT': [
        ('report_id', 'int', 'PK', ''),
        ('reporter_id', 'int', 'FK', ''),
        ('point_id', 'int', 'FK', ''),
        ('bin_id', 'int', 'FK', 'nullable'),
        ('duplicate_of_id', 'int', 'FK', 'nullable'),
        ('category', 'enum', '', 'FULL_BIN, OVERFLOW, DAMAGED_BIN, CONTAMINATION, ILLEGAL_DUMPING, OTHER'),
        ('description', 'varchar', '', ''),
        ('photo_path', 'varchar', '', 'nullable'),
        ('priority', 'enum', '', 'LOW, MEDIUM, HIGH'),
        ('status', 'enum', '', 'SUBMITTED, UNDER_REVIEW, ASSIGNED, RESOLVED, REJECTED, DUPLICATE'),
        ('created_at', 'datetime', '', ''),
        ('resolved_at', 'datetime', '', 'nullable'),
    ],
    'COLLECTION_SCHEDULE': [
        ('schedule_id', 'int', 'PK', ''),
        ('point_id', 'int', 'FK', ''),
        ('created_by', 'int', 'FK', ''),
        ('waste_type', 'enum', '', ''),
        ('time_slot', 'time', '', ''),
        ('is_active', 'boolean', '', ''),
    ],
    'SCHEDULE_DAY': [
        ('schedule_id', 'int', 'PK, FK', ''),
        ('day_of_week', 'enum', 'PK', 'MON, TUE, WED, THU, FRI, SAT'),
    ],
    'COLLECTION_TASK': [
        ('task_id', 'int', 'PK', ''),
        ('point_id', 'int', 'FK', ''),
        ('schedule_id', 'int', 'FK', 'nullable'),
        ('report_id', 'int', 'FK, UK', 'nullable, unique'),
        ('worker_id', 'int', 'FK', 'nullable'),
        ('waste_type', 'enum', '', 'nullable = all bins at point'),
        ('scheduled_date', 'date', '', ''),
        ('priority', 'enum', '', 'LOW, MEDIUM, HIGH'),
        ('status', 'enum', '', 'UNASSIGNED, ASSIGNED, IN_PROGRESS, COMPLETED, MISSED'),
        ('started_at', 'datetime', '', 'nullable'),
        ('completed_at', 'datetime', '', 'nullable'),
        ('remarks', 'varchar', '', 'nullable'),
    ],
    'COLLECTION_RECORD': [
        ('record_id', 'int', 'PK', ''),
        ('task_id', 'int', 'FK', 'UK with bin_id'),
        ('bin_id', 'int', 'FK', ''),
        ('weight_kg', 'decimal', '', ''),
        ('fill_status_after', 'enum', '', ''),
        ('recorded_at', 'datetime', '', ''),
    ],
    'NOTIFICATION': [
        ('notification_id', 'int', 'PK', ''),
        ('user_id', 'int', 'FK', ''),
        ('type', 'varchar', '', ''),
        ('message', 'varchar', '', ''),
        ('link', 'varchar', '', 'nullable'),
        ('is_read', 'boolean', '', ''),
        ('created_at', 'datetime', '', ''),
    ],
    'REWARD_TRANSACTION': [
        ('txn_id', 'int', 'PK', ''),
        ('user_id', 'int', 'FK', ''),
        ('report_id', 'int', 'FK, UK', 'unique'),
        ('points', 'int', '', ''),
        ('reason', 'varchar', '', ''),
        ('created_at', 'datetime', '', ''),
    ],
    'LOGIN_LOG': [
        ('login_id', 'int', 'PK', ''),
        ('user_id', 'int', 'FK', ''),
        ('logged_in_at', 'datetime', '', ''),
    ],
    'POINT_FOLLOW': [
        ('user_id', 'int', 'PK, FK', ''),
        ('point_id', 'int', 'PK, FK', ''),
        ('created_at', 'datetime', '', ''),
    ],
    'STATUS_LOG': [
        ('log_id', 'int', 'PK', ''),
        ('report_id', 'int', 'FK', 'nullable'),
        ('task_id', 'int', 'FK', 'nullable'),
        ('old_status', 'varchar', '', 'nullable'),
        ('new_status', 'varchar', '', ''),
        ('note', 'varchar', '', 'nullable'),
        ('changed_by', 'int', 'FK', ''),
        ('changed_at', 'datetime', '', ''),
    ],
}

W,H=2100,1180
G='#b9b7ae'; T='#1f1f1f'; L='#6f6f6f'; B='#3b6fd4'; BF='#e8eef9'
CW,HH,RH=300,36,26
CX=[25+i*(CW+137) for i in range(5)]
POS={'REWARD_TRANSACTION':(0,90),'NOTIFICATION':(0,640),'USER':(1,90),'STATUS_LOG':(1,650),
     'WASTE_REPORT':(2,90),'COLLECTION_TASK':(2,565),'RECYCLING_POINT':(3,110),'COLLECTION_SCHEDULE':(3,700),
     'BIN':(4,90),'COLLECTION_RECORD':(4,455),'SCHEDULE_DAY':(4,745),
     'LOGIN_LOG':(0,370),'POINT_FOLLOW':(2,1020)}
o=[]; a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Inter, Roboto, sans-serif">')
a('<rect width="100%" height="100%" fill="white"/>')
def box(n):
    c,y=POS[n]; return CX[c],y,CX[c]+CW,y+HH+RH*len(ENTITIES[n])
def ln(x1,y1,x2,y2): a(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{L}" stroke-width="2.2"/>')
def end(x,y,d,card):
    """Symbol at an entity edge. d = direction away from the entity; card = 1, 01, 0M or 1M."""
    dx,dy=d; px,py=-dy,dx
    def bar(k): ln(x+dx*k+px*9,y+dy*k+py*9,x+dx*k-px*9,y+dy*k-py*9)
    if card[-1]=='M':
        ln(x+dx*17,y+dy*17,x+px*9,y+py*9); ln(x+dx*17,y+dy*17,x-px*9,y-py*9)
    else: bar(10)
    k=24 if card[-1]=='M' else 23
    if card in('0M','01'): a(f'<circle cx="{x+dx*k}" cy="{y+dy*k}" r="6.5" fill="white" stroke="{L}" stroke-width="2.2"/>')
    else: bar(20 if card=='1M' else 17)
def rel(pts,c1,c2,label,lx,ly,anchor='middle'):
    a('<polyline points="'+' '.join(f'{x},{y}' for x,y in pts)+f'" fill="none" stroke="{L}" stroke-width="2.2"/>')
    def u(p,q): return ((q[0]>p[0])-(q[0]<p[0]),(q[1]>p[1])-(q[1]<p[1]))
    end(*pts[0],u(pts[0],pts[1]),c1); end(*pts[-1],u(pts[-1],pts[-2]),c2)
    a(f'<text x="{lx}" y="{ly}" text-anchor="{anchor}" font-size="18" font-style="italic" fill="{T}">{label}</text>')
bx={n:box(n) for n in POS}
Lf=lambda n:bx[n][0]; Tp=lambda n:bx[n][1]; Rt=lambda n:bx[n][2]; Bt=lambda n:bx[n][3]; Mx=lambda n:(bx[n][0]+bx[n][2])/2
gap=lambda i:CX[i]+CW+137/2   # middle of the gap after column i
rel([(Lf('USER'),190),(Rt('REWARD_TRANSACTION'),190)],'1','0M','earns',gap(0),178)
rel([(Lf('USER'),450),(gap(0)+18,450),(gap(0)+18,720),(Rt('NOTIFICATION'),720)],'1','0M','receives',gap(0)-22,708)
rel([(Rt('USER'),190),(Lf('WASTE_REPORT'),190)],'1','0M','submits',gap(1),178)
rel([(Mx('USER'),Bt('USER')),(Mx('USER'),Tp('STATUS_LOG'))],'1','0M','makes change',Mx('USER')+14,(Bt('USER')+Tp('STATUS_LOG'))/2+6,'start')
rel([(Rt('USER'),470),(gap(1)+22,470),(gap(1)+22,640),(Lf('COLLECTION_TASK'),640)],'01','0M','is assigned',gap(1)+32,515,'start')
rel([(Lf('WASTE_REPORT'),400),(gap(1)-22,400),(gap(1)-22,700),(Rt('STATUS_LOG'),700)],'01','0M','has history',gap(1)-5,388)
rel([(Lf('COLLECTION_TASK'),810),(Rt('STATUS_LOG'),810)],'01','0M','has history',gap(1),798)
rel([(Lf('USER'),478),(gap(0)-10,478),(gap(0)-10,985),(Mx('COLLECTION_SCHEDULE'),985),(Mx('COLLECTION_SCHEDULE'),Bt('COLLECTION_SCHEDULE'))],'1','0M','creates',Mx('STATUS_LOG'),973)
rel([(Mx('WASTE_REPORT')-60,Tp('WASTE_REPORT')),(Mx('WASTE_REPORT')-60,42),(Mx('REWARD_TRANSACTION'),42),(Mx('REWARD_TRANSACTION'),Tp('REWARD_TRANSACTION'))],'1','01','awards',Mx('USER'),30)
rel([(Mx('BIN'),Tp('BIN')),(Mx('BIN'),42),(Mx('WASTE_REPORT')+60,42),(Mx('WASTE_REPORT')+60,Tp('WASTE_REPORT'))],'01','0M','is subject of',Mx('RECYCLING_POINT'),30)
rel([(Mx('WASTE_REPORT'),Bt('WASTE_REPORT')),(Mx('WASTE_REPORT'),Tp('COLLECTION_TASK'))],'01','01','creates',Mx('WASTE_REPORT')+14,(Bt('WASTE_REPORT')+Tp('COLLECTION_TASK'))/2+6,'start')
R=Rt('WASTE_REPORT')
rel([(R,120),(R+62,120),(R+62,178),(R,178)],'01','0M','duplicate of',R+68,110)
rel([(Lf('RECYCLING_POINT'),255),(R,255)],'1','0M','is location of',gap(2),243)
rel([(Lf('RECYCLING_POINT'),300),(gap(2),300),(gap(2),590),(Rt('COLLECTION_TASK'),590)],'1','0M','is collected in',gap(2)+10,440,'start')
rel([(Mx('RECYCLING_POINT'),Bt('RECYCLING_POINT')),(Mx('RECYCLING_POINT'),Tp('COLLECTION_SCHEDULE'))],'1','0M','has',Mx('RECYCLING_POINT')+14,520,'start')
rel([(Rt('RECYCLING_POINT'),225),(Lf('BIN'),225)],'1','0M','contains',gap(3),213)
rel([(Mx('BIN'),Bt('BIN')),(Mx('BIN'),Tp('COLLECTION_RECORD'))],'1','0M','has',Mx('BIN')+14,(Bt('BIN')+Tp('COLLECTION_RECORD'))/2+6,'start')
rel([(Rt('COLLECTION_TASK'),630),(Lf('COLLECTION_RECORD'),630)],'1','0M','produces',gap(3),618)
rel([(Lf('COLLECTION_SCHEDULE'),790),(Rt('COLLECTION_TASK'),790)],'01','0M','generates',gap(2),778)
rel([(Rt('COLLECTION_SCHEDULE'),790),(Lf('SCHEDULE_DAY'),790)],'1','1M','runs on',gap(3),778)
rel([(Lf('USER'),420),(Rt('LOGIN_LOG'),420)],'1','0M','logs in',gap(0)-6,408)
rel([(Lf('USER'),300),(gap(0)+44,300),(gap(0)+44,1070),(Lf('POINT_FOLLOW'),1070)],'1','0M','follows',gap(1),1058)
rel([(Rt('RECYCLING_POINT'),340),(gap(3),340),(gap(3),1070),(Rt('POINT_FOLLOW'),1070)],'1','0M','is followed in',gap(2),1058)
for n,rows in ENTITIES.items():
    x,y,x2,y2=bx[n]
    a(f'<rect x="{x}" y="{y}" width="{CW}" height="{y2-y}" fill="white"/><rect x="{x}" y="{y}" width="{CW}" height="{HH}" fill="{BF}"/>')
    a(f'<text x="{x+CW/2}" y="{y+25}" text-anchor="middle" font-size="20" font-weight="700" fill="{T}">{n}</text>')
    for i,(c,t,k,note) in enumerate(rows):
        yy=y+HH+RH*i
        if i: a(f'<line x1="{x}" y1="{yy}" x2="{x2}" y2="{yy}" stroke="#e6e5e0" stroke-width="1"/>')
        nul='nullable' in note
        k2=k.replace(', ',' ')
        a(f'<text x="{x+8}" y="{yy+19}" font-size="15" font-weight="700" fill="{B}">{k2}</text>')
        a(f'<text x="{x+58}" y="{yy+20}" font-size="19" fill="{T}"{" font-weight=\"700\"" if "PK" in k else ""}>{c}{"*" if nul else ""}</text>')
        a(f'<text x="{x2-8}" y="{yy+20}" text-anchor="end" font-size="16" fill="{L}">{t}</text>')
    a(f'<line x1="{x}" y1="{y+HH}" x2="{x2}" y2="{y+HH}" stroke="{B}" stroke-width="2"/><rect x="{x}" y="{y}" width="{CW}" height="{y2-y}" rx="3" fill="none" stroke="{B}" stroke-width="2.5"/>')
# key
y=1152; x=30
a(f'<text x="{x}" y="{y+6}" font-size="17" font-weight="700" fill="{T}">Key</text>')
for px,c,t in [(90,'1','exactly one'),(300,'01','zero or one'),(510,'0M','zero or many'),(735,'1M','one or many')]:
    ln(px,y,px+45,y); ln(px,y-11,px,y+11); end(px,y,(1,0),c); a(f'<text x="{px+55}" y="{y+6}" font-size="17" fill="{T}">{t}</text>')
a(f'<text x="965" y="{y+6}" font-size="17" fill="{T}">PK primary key, FK foreign key, UK unique key, * nullable</text>')
a('</svg>')
open('erd-diagram.svg','w').write('\n'.join(o))
