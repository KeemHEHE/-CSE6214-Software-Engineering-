"""Draws the EcoBin MMU use case diagram (Section 3.2).
Run: python3 generate_use_case.py  then  rsvg-convert use-case-diagram.svg -o use-case-diagram.png
"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import math
W,H=2080,1680
G='#b9b7ae'; T='#1f1f1f'; L='#6f6f6f'
o=[]; a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Inter, Roboto, sans-serif">')
a('<rect width="100%" height="100%" fill="white"/>')
a(f'<defs><marker id="open" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M1,1 L11,6 L1,11" fill="none" stroke="{L}" stroke-width="1.6"/></marker></defs>')
BX0,BX1,BY0,BY1=330,1750,130,1640
a(f'<rect x="{BX0}" y="{BY0}" width="{BX1-BX0}" height="{BY1-BY0}" rx="14" fill="none" stroke="{G}" stroke-width="2.5"/>')
a(f'<text x="{BX0+30}" y="{BY0+46}" font-size="30" font-weight="700" fill="{T}">EcoBin MMU</text>')
LX,CX,RXc=590,1040,1490
R=195; RY=50
U={ # id: (x,y,lines)
'UC02':(LX,230,['UC-02 Register','Account']),
'UC07':(LX,355,['UC-07 Submit','Waste Report']),
'UC08':(LX,480,['UC-08 Track','Report Status']),
'UC11':(LX,1180,['UC-11 View','Assigned Tasks']),
'UC12':(LX,1305,['UC-12 Update Task and','Record Collection']),
'SN':(CX,300,['Send Notification']),
'RP':(CX,670,['Reset Password']),
'UC01':(CX,810,['UC-01 Log In']),
'UC03':(CX,935,['UC-03 Manage','Own Profile']),
'UC16':(CX,1060,['UC-16 View','Notifications']),
'UC18':(1080,1170,['UC-18 View Recycling','Points and Map']),
'UC13':(RXc,200,['UC-13 Review and','Resolve Reports']),
'UC10':(RXc,325,['UC-10 Assign','Collection Tasks']),
'UC09':(RXc,450,['UC-09 Manage','Collection Schedules']),
'UC05':(RXc,575,['UC-05 Manage','Recycling Points']),
'UC06':(RXc,700,['UC-06 Manage Bins']),
'UC14':(RXc,1190,['UC-14 View Performance','Dashboard']),
'UC15':(RXc,1315,['UC-15 Generate','Performance Report']),
'UC04':(RXc,1440,['UC-04 Manage','User Accounts']),
'UC17':(RXc,1565,['UC-17 Monitor','System Usage']),
}
rx={'SN':165,'RP':150,'UC01':170,'UC03':175,'UC16':175,'UC18':175}
def r_(k): return rx.get(k,R)
def edge(k,tx,ty):
    cx,cy,_=U[k]; r=r_(k); dx,dy=tx-cx,ty-cy; t=1/math.sqrt((dx/r)**2+(dy/RY)**2); return cx+dx*t,cy+dy*t
act={'Student/Staff':(170,400,'L'),'Collection Worker':(170,990,'L'),'Sustainability Officer':(1910,700,'R'),'Administrator':(1910,950,'R')}
links={'Student/Staff':['UC02','UC07','UC08','UC01','UC03','UC16','UC18'],
 'Collection Worker':['UC11','UC12','UC01','UC03','UC16','UC18'],
 'Sustainability Officer':['UC13','UC10','UC09','UC05','UC06','UC14','UC15','UC01','UC03','UC16','UC18'],
 'Administrator':['UC04','UC17','UC01','UC03','UC16','UC18']}
for n,(x,y,s) in act.items():
    ax=x+38 if s=='L' else x-38; ay=y+65
    for u in links[n]:
        cx,cy,_=U[u]; px=cx-r_(u) if s=='L' else cx+r_(u)
        a(f'<line x1="{ax}" y1="{ay}" x2="{px}" y2="{cy}" stroke="{G}" stroke-width="2"/>')
def dash(f,t,lab,lx,ly,path=None,anchor='middle'):
    if path is None:
        fx,fy,_=U[f]; tx,ty,_=U[t]; x1,y1=edge(f,tx,ty); x2,y2=edge(t,fx,fy); d=f'M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}'
    else: d=path
    a(f'<path d="{d}" fill="none" stroke="{L}" stroke-width="2" stroke-dasharray="9 7" marker-end="url(#open)"/>')
    a(f'<text x="{lx}" y="{ly}" text-anchor="{anchor}" font-size="19" fill="{L}">{lab}</text>')
dash('UC02','SN','«include»',800,222,anchor='start')
dash('UC07','SN','«include»',770,303,anchor='start')
dash('UC13','SN','«include»',1240,222)
dash('UC10','SN','«include»',1240,350)
dash('RP','SN','«include»',1052,500,anchor='start')
dash('RP','UC01','«extend»',1052,746,anchor='start')
dash('UC15','UC14','«extend»',1502,1258,anchor='start')
# UC-12 include via corridor
x1=LX+R; y1=1305; cx=832; sx,sy=edge('SN',cx,340)
dash('UC12','SN','«include»',cx+10,1240,path=f'M{x1},{y1} L{cx},{y1} L{cx},{sy+40} L{sx:.1f},{sy:.1f}',anchor='start')
# Email service
a(f'<line x1="{CX}" y1="{300-RY}" x2="{CX}" y2="98" stroke="{G}" stroke-width="2"/>')
a(f'<rect x="{CX-110}" y="14" width="220" height="84" rx="8" fill="white" stroke="{G}" stroke-width="2.5"/>')
a(f'<text x="{CX}" y="45" text-anchor="middle" font-size="18" fill="{L}">«system»</text>')
a(f'<text x="{CX}" y="80" text-anchor="middle" font-size="24" font-weight="700" fill="{T}">Email Service</text>')
for k,(x,y,ls) in U.items():
    hi=k=='UC01'
    a(f'<ellipse cx="{x}" cy="{y}" rx="{r_(k)}" ry="{RY}" fill="{"#e8eef9" if hi else "white"}" stroke="{"#3b6fd4" if hi else G}" stroke-width="{4 if hi else 2.5}"/>')
    y0=y+8-(len(ls)-1)*14
    for i,l in enumerate(ls):
        a(f'<text x="{x}" y="{y0+i*28}" text-anchor="middle" font-size="23" {"font-weight=\"700\"" if hi else ""} fill="{T}">{l}</text>')
for n,(x,y,s) in act.items():
    a(f'<g stroke="{G}" stroke-width="3" fill="none"><circle cx="{x}" cy="{y}" r="19"/><line x1="{x}" y1="{y+19}" x2="{x}" y2="{y+85}"/><line x1="{x-31}" y1="{y+43}" x2="{x+31}" y2="{y+43}"/><line x1="{x}" y1="{y+85}" x2="{x-24}" y2="{y+127}"/><line x1="{x}" y1="{y+85}" x2="{x+24}" y2="{y+127}"/></g>')
    ws=n.split(' ') if n=='Sustainability Officer' else [n]
    for i,w in enumerate(ws):
        a(f'<text x="{x}" y="{y+170+i*32}" text-anchor="middle" font-size="25" font-weight="700" fill="{T}">{w}</text>')
a('</svg>')
open('use-case-diagram.svg','w').write('\n'.join(o))
