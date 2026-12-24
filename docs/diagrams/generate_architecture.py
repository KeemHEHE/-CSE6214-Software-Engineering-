"""Draws the EcoBin MMU system architecture diagram (Section 5).
Run: python3 generate_architecture.py  then  rsvg-convert -z 1.5 architecture-diagram.svg -o architecture-diagram.png
"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
W,H=2070,1370
G='#b9b7ae'; T='#1f1f1f'; L='#6f6f6f'; B='#3b6fd4'; BF='#e8eef9'
o=[]; a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Inter, Roboto, sans-serif">')
a('<rect width="100%" height="100%" fill="white"/>')
a(f'<defs><marker id="arr" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L12,6 L0,12 z" fill="{L}"/></marker></defs>')

def text(x,y,s,size=23,bold=False,fill=T,anchor='middle'):
    a(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}"{" font-weight=\"700\"" if bold else ""} fill="{fill}">{s}</text>')
def rect(x,y,w,h,fill='white',stroke=G,sw=2.5,rx=10):
    a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
def tier(y,h,name,sub):
    rect(40,y,1600,h,rx=14)
    a(f'<text x="70" y="{y+42}" font-size="27" fill="{T}"><tspan font-weight="700">{name}</tspan><tspan fill="{L}" font-size="22" dx="12">{sub}</tspan></text>')
def box(x,y,w,h,title,lines,**k):
    rect(x,y,w,h,**k)
    n=len(title)*30+len(lines)*27; yy=y+(h-n)/2+23
    for t in title: text(x+w/2,yy,t,24,True); yy+=30
    for l in lines: text(x+w/2,yy,l,21,fill=L); yy+=27
def arrow(d,both=False):
    a(f'<path d="{d}" fill="none" stroke="{L}" stroke-width="2.2" stroke-linejoin="round" marker-end="url(#arr)"{" marker-start=\"url(#arr)\"" if both else ""}/>')
def cyl(x,y,w,h,title,sub):
    r=16
    a(f'<path d="M{x},{y+r} v{h-2*r} a{w/2},{r} 0 0 0 {w},0 v-{h-2*r}" fill="white" stroke="{G}" stroke-width="2.5"/>')
    a(f'<ellipse cx="{x+w/2}" cy="{y+r}" rx="{w/2}" ry="{r}" fill="white" stroke="{G}" stroke-width="2.5"/>')
    text(x+w/2,y+72,title,24,True); text(x+w/2,y+101,sub,21,fill=L)

# Presentation tier
tier(30,220,'Presentation tier','React single-page application in the browser')
for x,t,l in [(95,'Student/Staff pages',['Report form, My Reports,','Points list, Map, Leaderboard']),
              (472,'Collection Worker pages',["Today's Tasks, Task Detail,",'Points list, Map']),
              (849,'Officer pages',['Dashboard, Reports Queue,','Bins, Schedules, Map']),
              (1226,'Administrator pages',['User Management,','System Usage, Map'])]:
    box(x,95,359,125,[t],l)

# Application tier
tier(330,710,'Application tier','Node.js + Express REST API')
box(95,400,1490,80,['Middleware'],['Auth token check, role guard, input validation, error handler'])
arrow('M840,480 V518')
rect(70,520,1540,330,fill='#fafaf8',rx=12)
text(95,556,'One module per subsystem',22,True,anchor='start')
MW_,MY,MH=232,675,150
X=[95,351,607,989,1353]
for x,t,l in zip(X,[['M1 User','Management'],['M2 Points','and Bins'],['M3 Waste','Reporting'],['M4 Scheduling','and Tasks'],['M5 Reporting and','Notifications']],
    [['/api/auth','/api/users'],['/api/points','/api/bins'],['/api/reports'],['/api/schedules','/api/tasks'],['/api/dashboard','/api/notifications']]):
    box(x,MY,MW_,MH,t,l,fill=BF,stroke=B)
c=[x+MW_/2 for x in X]
arrow('M840,250 V398',True); text(858,297,'HTTPS, JSON',21,fill=L,anchor='start')
# M3 <-> M4, M4 -> M5
arrow(f'M839,725 H987'); text(913,714,'create task',20,fill=L)
arrow(f'M989,775 H841'); text(913,802,'resolve report',20,fill=L)
arrow(f'M1221,750 H1351'); text(1286,739,'raise event',20,fill=L)
# M3 -> M5 above M4
arrow(f'M{c[2]},{MY} V638 H{c[4]} V{MY-2}'); text(c[3],628,'raise event',20,fill=L)
# M1 -> SMTP, M5 -> SMTP
arrow(f'M{c[0]},{MY} V590 H1778'); text(c[3],580,'verification and reset emails',20,fill=L)
arrow(f'M1585,750 H1778'); text(1711,739,'send email',20,fill=L)
# Data access, scheduler
box(95,920,488,90,['Data access layer'],['Parameterised SQL, transactions'])
arrow('M339,850 V918'); text(357,892,'all modules',20,fill=L,anchor='start')
box(989,920,596,90,['Scheduler job (node-cron)'],['06:00 task generation, escalation check, daily backup'])
arrow(f'M{c[3]},920 V{MY+MH+2}'); arrow(f'M{c[4]},920 V{MY+MH+2}')

# Data tier
tier(1110,230,'Data tier','')
cyl(182,1172,313,140,'SQLite database','all entities in Section 4')
cyl(566,1172,313,140,'Photo storage','server file system')
arrow('M339,1010 V1170',True); text(357,1082,'SQL',20,fill=L,anchor='start')
arrow(f'M{c[2]},825 V1170'); text(c[2]+18,1082,'report photos',20,fill=L,anchor='start')

rect(940,1165,670,150,fill='#fafaf8')
text(960,1196,'Reads across modules',21,True,anchor='start')
for i,l in enumerate(['M1 system usage reads M3 reports and M4 tasks','Campus map (OPT-02) reads M2 points and M4 tasks','M5 notifications reads followed points (OPT-02)','M5 dashboard reads data from M2 to M4']):
    text(960,1224+i*26,l,19,fill=L,anchor='start')

# External system
rect(1780,540,250,260)
text(1905,640,'«system»',20,fill=L); text(1905,674,'Email Service',24,True); text(1905,704,'SMTP, external',21,fill=L)
a('</svg>')
open('architecture-diagram.svg','w').write('\n'.join(o))
