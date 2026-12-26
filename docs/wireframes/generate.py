"""Generate low-fidelity wireframe SVGs for the EcoBin MMU Part I report.
Usage: python generate.py <output_dir>
Each wireframe is drawn twice: a laptop browser version and an iPhone (390 x 844) version.
SVGs can be dragged into Figma, where they become editable layers."""
import os, sys
from xml.sax.saxutils import escape

OUT = sys.argv[1]
FONT = "Inter, Segoe UI, Arial, sans-serif"
INK, MUTED, LINE, FILL, PANEL = "#1f2937", "#6b7280", "#9ca3af", "#f3f4f6", "#ffffff"
ACCENT, NOTE, HIGH, MED = "#15803d", "#2563eb", "#dc2626", "#d97706"
OFFICER_NAV = ("Dashboard", "Reports", "Tasks", "Schedules", "Points & Bins", "Map")
ADMIN_NAV = ("Users", "System Usage", "Map")
STUDENT_NAV = ("My Reports", "Report a Problem", "Recycling Points", "Map", "Leaderboard")
WORKER_NAV = ("Today's Tasks", "Upcoming", "Points", "Map", "Profile")


class Svg:
    def __init__(self, w, h, title, subtitle):
        self.w, self.h, self.parts, self.notes = w, h, [], []
        self.rect(0, 0, w, h, fill="#fafafa", stroke="none")
        self.text(32, 44, title, 22, 700)
        self.text(32, 70, subtitle, 14, 400, MUTED)

    def rect(self, x, y, w, h, fill=PANEL, stroke=LINE, r=0, sw=1, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

    def line(self, x1, y1, x2, y2, stroke=LINE, sw=1):
        self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"/>')

    def circle(self, cx, cy, r, fill, stroke="none"):
        self.parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{stroke}"/>')

    def text(self, x, y, s, size=13, weight=400, fill=INK, anchor="start"):
        self.parts.append(f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}">{escape(s)}</text>')

    # --- widgets ---
    def button(self, x, y, w, label, primary=False, h=34):
        self.rect(x, y, w, h, ACCENT if primary else PANEL, ACCENT if primary else LINE, 6)
        self.text(x + w / 2, y + h / 2 + 5, label, 13, 600, "#fff" if primary else INK, "middle")

    def field(self, x, y, w, label, value="", dropdown=False, h=34):
        if label:
            self.text(x, y - 8, label, 12, 600, MUTED)
        self.rect(x, y, w, h, PANEL, LINE, 4)
        self.text(x + 10, y + h / 2 + 5, value, 13, 400, INK if value else MUTED)
        if dropdown:
            self.text(x + w - 16, y + h / 2 + 5, "▾", 13, 400, MUTED, "middle")

    def radio(self, x, y, label, on=False):
        self.circle(x + 7, y - 4, 7, PANEL, LINE)
        if on:
            self.circle(x + 7, y - 4, 4, ACCENT)
        self.text(x + 20, y, label, 13)

    def check(self, x, y, label, on=False):
        self.rect(x, y - 12, 14, 14, ACCENT if on else PANEL, ACCENT if on else LINE, 3)
        if on:
            self.text(x + 7, y - 1, "✓", 11, 700, "#fff", "middle")
        self.text(x + 22, y, label, 13)

    def pill(self, x, y, label, color):
        w = 8 * len(label) + 16
        self.rect(x, y - 14, w, 20, color + "22", color, 10)
        self.text(x + w / 2, y + 1, label, 11, 700, color, "middle")
        return w

    def table(self, x, y, cols, rows, row_h=36, highlight=None):
        total = sum(c[1] for c in cols)
        self.rect(x, y, total, row_h * (len(rows) + 1), PANEL, LINE, 4)
        self.rect(x, y, total, row_h, FILL, LINE, 4)
        cx = x
        for name, w in cols:
            self.text(cx + 10, y + 23, name, 12, 700, MUTED)
            cx += w
        for i, row in enumerate(rows):
            ry = y + row_h * (i + 1)
            if highlight == i:
                self.rect(x + 1, ry, total - 2, row_h, "#ecfdf5", "none")
            self.line(x, ry, x + total, ry)
            cx = x
            for (name, w), cell in zip(cols, row):
                if isinstance(cell, tuple):
                    kind, val, color = cell
                    if kind == "pill":
                        self.pill(cx + 10, ry + 23, val, color)
                    elif kind == "check":
                        self.check(cx + 12, ry + 24, "", val)
                    elif kind == "btn":
                        self.button(cx + 6, ry + 5, w - 12, val, color, 26)
                else:
                    self.text(cx + 10, ry + 23, cell, 13)
                cx += w

    # --- frames ---
    def phone(self, x, y, title, bell=True, menu=True):
        """iPhone 15-size frame (390 x 844 pt). Returns the content origin; callers add 16 for padding."""
        w, h = 390, 844
        self.rect(x - 10, y - 10, w + 20, h + 20, "#1f2937", "#111827", 58)
        self.rect(x, y, w, h, PANEL, "none", 48)
        self.rect(x + w / 2 - 62, y + 11, 124, 36, "#111827", "none", 18)           # Dynamic Island
        self.text(x + 50, y + 34, "9:41", 15, 600)
        for k in range(4):                                                          # signal bars
            self.rect(x + w - 92 + k * 6, y + 30 - k * 3, 4, 6 + k * 3, INK, "none", 1)
        self.rect(x + w - 60, y + 22, 26, 13, PANEL, INK, 4)                        # battery
        self.rect(x + w - 58, y + 24, 19, 9, INK, "none", 2)
        self.rect(x, y + 54, w, 52, FILL, "none")
        self.line(x, y + 106, x + w, y + 106)
        if menu:
            for k in range(3):                                                      # menu icon
                self.rect(x + 22, y + 72 + k * 6, 18, 2, INK, "none", 1)
        self.text(x + 54 if menu else x + 22, y + 86, title, 16, 700)
        if bell:
            self.text(x + w - 46, y + 86, "🔔", 15)
            self.circle(x + w - 28, y + 72, 8, HIGH)
            self.text(x + w - 28, y + 76, "2", 10, 700, "#fff", "middle")
        self.rect(x + w / 2 - 67, y + h - 14, 134, 5, INK, "none", 3)               # home indicator
        return x + 15, y + 106

    def browser(self, x, y, w, h, active, nav=None, user="Siti (Officer)", guest=False):
        self.rect(x, y, w, h, PANEL, LINE, 8)
        self.rect(x, y, w, 30, "#e5e7eb", LINE, 8)
        for i, c in enumerate(("#f87171", "#fbbf24", "#34d399")):
            self.circle(x + 18 + i * 16, y + 15, 5, c)
        self.rect(x + 80, y + 7, 360, 16, PANEL, "none", 8)
        self.text(x + 90, y + 19, "ecobin.mmu.edu.my", 11, 400, MUTED)
        self.rect(x, y + 30, w, 48, FILL, LINE)
        self.text(x + 20, y + 60, "♻ EcoBin MMU", 16, 700, ACCENT)
        if guest:
            return x, y + 78
        nx = x + 170
        for item in (nav or OFFICER_NAV):
            weight, color = (700, INK) if item == active else (400, MUTED)
            self.text(nx, y + 60, item, 13, weight, color)
            if item == active:
                self.line(nx, y + 76, nx + 7.5 * len(item), y + 76, ACCENT, 3)
            nx += 8 * len(item) + 30
        self.text(x + w - 20, y + 60, f"🔔  {user} ▾", 12, 400, MUTED, "end")
        return x, y + 78

    # --- annotations ---
    def mark(self, x, y, note):
        n = len(self.notes) + 1
        self.notes.append(note)
        self.circle(x, y, 11, NOTE)
        self.text(x, y + 4, str(n), 12, 700, "#fff", "middle")

    def notes_panel(self, x, y, w):
        self.text(x, y, "Annotations", 15, 700)
        cy = y + 30
        for i, note in enumerate(self.notes, 1):
            self.circle(x + 11, cy - 4, 11, NOTE)
            self.text(x + 11, cy, str(i), 12, 700, "#fff", "middle")
            lines = wrap(note, int(w / 7.2))
            for j, ln in enumerate(lines):
                self.text(x + 32, cy + j * 18, ln, 13, 400, INK)
            cy += 18 * len(lines) + 14

    def save(self, name):
        body = "\n".join(self.parts)
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
               f'viewBox="0 0 {self.w} {self.h}">\n{body}\n</svg>\n')
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            f.write(svg)


def wrap(s, n):
    out, cur = [], ""
    for word in s.split():
        if len(cur) + len(word) + 1 > n and cur:
            out.append(cur)
            cur = word
        else:
            cur = f"{cur} {word}".strip()
    return out + [cur]


# ---------------------------------------------------------------- WF1
def wf1_iphone():
    s = Svg(900, 1000, "Wireframe 1: Report a Problem (iPhone)", "UC-07 · Student/Staff · iPhone (390 × 844) · Owner: Aidan")
    x, y = s.phone(40, 110, "Report a Problem")
    x += 20; y += 40
    s.field(x, y, 320, "Recycling point *", "FCI Building Lobby", True); s.mark(x + 332, y + 17, "Point and bin are pre-filled when the form is opened by scanning a bin's QR code (FR-11).")
    y += 66
    s.field(x, y, 320, "Bin (optional)", "Plastic · B-014", True)
    y += 62
    s.text(x, y, "Category *", 12, 600, MUTED); s.mark(x + 332, y + 30, "Category is required; if missing, the field is highlighted and the report is not submitted (E2).")
    y += 26
    for i, (a, b) in enumerate((("Full bin", "Overflow"), ("Damaged bin", "Illegal dumping"), ("Contamination", "Other"))):
        s.radio(x, y + i * 28, a, False); s.radio(x + 160, y + i * 28, b, a == "Full bin")
    y += 100
    s.field(x, y, 320, "Description", "Bags piled next to the bin…", h=70); s.mark(x + 332, y + 35, "Free text, maximum 500 characters, with a live counter.")
    s.text(x + 316, y + 64, "28 / 500", 11, 400, MUTED, "end")
    y += 100
    s.text(x, y - 8, "Photo (optional)", 12, 600, MUTED)
    s.rect(x, y, 320, 64, FILL, LINE, 6, dash="6 4")
    s.text(x + 160, y + 37, "📷  Take or upload photo", 13, 600, MUTED, "middle"); s.mark(x + 332, y + 32, "JPG or PNG only, maximum 5 MB (NFR-04). An invalid file is rejected and the other fields stay filled in (E1).")
    y += 96
    s.button(x, y, 320, "SUBMIT REPORT", True, 44); s.mark(x + 332, y + 22, "If an open report for the same bin and category exists from the last 24 hours, a dialog asks 'Submit anyway?' (FR-18).")
    y += 70
    s.text(x + 160, y, "After submit: “Report #R-1042 submitted” → My Reports", 11, 400, MUTED, "middle")
    s.notes_panel(500, 140, 370)
    s.save("wf1-report-a-problem-iphone.svg")


# ---------------------------------------------------------------- WF2
def wf2_laptop():
    s = Svg(1500, 820, "Wireframe 2: Reports Queue and Review (Laptop)", "UC-13 · Sustainability Officer · laptop browser · Owner: Aidan")
    x, y = s.browser(30, 100, 1060, 690, "Reports")
    x += 24; y += 30
    s.text(x, y + 10, "Reports queue", 18, 700)
    s.field(x + 330, y - 8, 120, "", "Open", True); s.field(x + 460, y - 8, 160, "", "All points", True)
    s.field(x + 630, y - 8, 130, "", "Priority", True); s.field(x + 770, y - 8, 230, "", "🔍 Search")
    s.mark(x + 1012, y + 9, "Filters by status, point and priority; the list is sorted newest and highest priority first.")
    y += 44
    cols = [("ID", 80), ("Point", 220), ("Category", 160), ("Priority", 130), ("Status", 170), ("Submitted", 250)]
    s.table(x, y, cols, [
        ["#1042", "FCI Building Lobby", "Overflow", ("pill", "HIGH", HIGH), ("pill", "SUBMITTED", NOTE), "10:12 today"],
        ["#1041", "Library Level 1", "Full bin", ("pill", "MEDIUM", MED), ("pill", "UNDER REVIEW", MED), "09:40 today"],
        ["#1037", "Cafeteria", "Contamination", ("pill", "LOW", MUTED), ("pill", "SUBMITTED", NOTE), "Yesterday 16:05"],
    ], highlight=0)
    y += 170
    s.rect(x, y, 1010, 300, PANEL, LINE, 6)
    s.text(x + 20, y + 30, "Report #1042", 16, 700)
    s.rect(x + 20, y + 50, 180, 130, FILL, LINE, 4); s.text(x + 110, y + 120, "[ photo ]", 13, 400, MUTED, "middle")
    s.text(x + 220, y + 70, "Reporter: Dev (student)", 13); s.text(x + 420, y + 70, "Bin: B-014 Plastic", 13)
    s.text(x + 220, y + 96, "“Bags piled next to the bin, overflowing onto the floor.”", 13, 400, MUTED)
    s.field(x + 220, y + 136, 160, "Priority", "High", True); s.mark(x + 392, y + 153, "Officer sets priority (Low, Medium, High) while the report is Under Review.")
    s.button(x + 20, y + 200, 200, "Create collection task", True); s.button(x + 232, y + 200, 110, "Resolve")
    s.button(x + 354, y + 200, 200, "Mark duplicate of #___"); s.button(x + 566, y + 200, 100, "Reject")
    s.mark(x + 680, y + 217, "Create task (goes to Task Assignment, UC-10), resolve with a note, close as duplicate, or reject with a reason. Reports are never deleted (FR-17).")
    s.text(x + 20, y + 270, "Status history:  Submitted 10:12  →  Under Review 10:20 (Officer Siti)", 12, 400, MUTED)
    s.mark(x + 450, y + 266, "Every status change is shown with who made it and when (NFR-09).")
    s.notes_panel(1120, 130, 350)
    s.save("wf2-reports-queue-laptop.svg")


# ---------------------------------------------------------------- WF3
def wf3_iphone():
    s = Svg(1320, 1000, "Wireframe 3: Today's Tasks and Record Collection (iPhone)", "UC-11, UC-12, OPT-04 · Collection Worker · iPhone (390 × 844) · Owner: Hafiy")
    x, y = s.phone(40, 110, "Today's Tasks")
    x += 16; y += 16
    s.rect(x, y, 328, 34, FILL, LINE, 17)
    s.rect(x + 2, y + 2, 162, 30, PANEL, LINE, 15)
    s.text(x + 83, y + 22, "Today · Wed 13 Jan", 12, 700, INK, "middle")
    s.text(x + 246, y + 22, "Upcoming (7 days)", 12, 400, MUTED, "middle")
    s.mark(x + 340, y + 17, "Today is the worker's home page; the Upcoming tab lists tasks for the next 7 days (FR-22).")
    y += 48
    s.button(x, y, 328, "🧭  Suggest visiting order")
    s.mark(x + 340, y + 17, "OPT-04: re-lists today's open tasks in nearest-neighbour order from the facilities office. It is only a suggestion and changes no task.")
    y += 50
    tasks = [("HIGH", HIGH, "FCI Building Lobby", "From report #1042 · 10:30", "1"),
             ("", None, "Library Level 1 · Paper", "Scheduled · 11:00", "2"),
             ("", None, "Cafeteria · General", "Scheduled · 14:00", "3")]
    for i, (pr, col, name, sub, order) in enumerate(tasks):
        s.rect(x, y, 328, 100, PANEL, HIGH if col else LINE, 8, 2 if col else 1)
        s.circle(x + 22, y + 26, 12, FILL, LINE); s.text(x + 22, y + 30, order, 11, 700, MUTED, "middle")
        s.text(x + 44, y + 30, name, 14, 700)
        if pr:
            s.pill(x + 258, y + 30, pr, col)
        s.text(x + 44, y + 52, sub, 12, 400, MUTED)
        s.button(x + 44, y + 62, 90, "Start", i == 0, 28)
        if i == 0:
            s.mark(x + 340, y + 50, "Each card shows point, waste type, time slot, source (schedule or report) and priority, sorted by time then priority.")
        y += 112
    s.text(x + 164, y + 10, "3 tasks · 0 completed", 12, 400, MUTED, "middle")

    x, y = s.phone(490, 110, "Task T-311", bell=False)
    x += 16; y += 16
    s.pill(x, y + 14, "IN PROGRESS", MED)
    s.text(x, y + 46, "FCI Building Lobby", 16, 700); s.text(x, y + 66, "Started 10:34 · from report #1042", 12, 400, MUTED)
    s.mark(x + 340, y + 40, "Tapping Start sets the task to In Progress and records the start time (UC-12 step 1).")
    y += 90
    for bin_name, kg in (("Bin B-014 · Plastic", "6.4"), ("Bin B-015 · Paper", "3.1")):
        s.rect(x, y, 328, 112, FILL, LINE, 8)
        s.text(x + 14, y + 26, bin_name, 14, 700)
        s.field(x + 14, y + 58, 140, "Weight (kg)", kg); s.field(x + 170, y + 58, 144, "Status after", "Empty", True)
        if bin_name.startswith("Bin B-014"):
            s.mark(x + 340, y + 75, "Weight per bin, 0–500 kg (E1), and fill status after collection. Choosing Damaged raises a High-priority report (A1).")
        y += 124
    s.field(x, y + 22, 328, "Remarks", "")
    y += 76
    s.button(x, y, 120, "Missed"); s.button(x + 132, y, 196, "COMPLETE", True)
    s.mark(x + 340, y + 17, "Complete saves all weights and bin updates in one transaction and resolves the linked report (FR-25, NFR-10). Missed needs a reason.")
    s.notes_panel(930, 140, 370)
    s.save("wf3-todays-tasks-iphone.svg")


# ---------------------------------------------------------------- WF4
def wf4_laptop():
    s = Svg(1500, 820, "Wireframe 4: Performance Dashboard (Laptop)", "UC-14, UC-15, OPT-03 · Sustainability Officer · laptop browser · Owner: Tian Yang")
    x, y = s.browser(30, 100, 1060, 690, "Dashboard")
    x += 24; y += 30
    s.text(x, y + 10, "Dashboard", 18, 700)
    s.field(x + 420, y - 8, 130, "", "01/01/2027", True); s.text(x + 562, y + 14, "–", 14, 400, MUTED)
    s.field(x + 578, y - 8, 130, "", "31/01/2027", True); s.mark(x + 720, y + 9, "Date range applies to every figure on the page (FR-26).")
    s.button(x + 890, y - 8, 120, "Export ▾", True); s.mark(x + 1022, y + 9, "Export the monthly report as PDF or raw data as CSV (UC-15, FR-28).")
    y += 46
    for i, (label, val, col) in enumerate((("Collected", "1,284.5 kg", INK), ("Open reports", "12", INK), ("Overdue tasks", "3", HIGH), ("Avg resolution time", "5.2 h", INK))):
        s.rect(x + i * 255, y, 245, 90, PANEL, LINE, 6)
        s.text(x + i * 255 + 18, y + 32, label, 12, 600, MUTED); s.text(x + i * 255 + 18, y + 70, val, 26, 700, col)
    s.mark(x + 1022, y + 45, "Open reports, overdue tasks (not done by end of scheduled day) and average report resolution time (FR-27).")
    y += 110
    s.rect(x, y, 500, 230, PANEL, LINE, 6); s.text(x + 18, y + 30, "Weight by waste type (kg)", 14, 700)
    for i, (t, kg) in enumerate((("Paper", 520), ("Plastic", 360), ("General", 200), ("Metal", 120), ("Glass", 84))):
        by = y + 56 + i * 32
        s.text(x + 18, by + 14, t, 12, 400, MUTED); s.rect(x + 90, by, kg * 0.62, 20, ACCENT, "none", 3)
        s.text(x + 98 + kg * 0.62, by + 15, f"{kg}", 12, 600)
    s.rect(x + 510, y, 500, 230, PANEL, LINE, 6); s.text(x + 528, y + 30, "Top points by weight", 14, 700)
    for i, (p, kg) in enumerate((("Library Level 1", "310 kg"), ("FCI Building Lobby", "205 kg"), ("Cafeteria", "190 kg"), ("Hostel Block A", "142 kg"), ("FOM Building", "118 kg"))):
        s.text(x + 528, y + 64 + i * 32, f"{i + 1}.  {p}", 13); s.text(x + 990, y + 64 + i * 32, kg, 13, 600, INK, "end")
    y += 250
    s.rect(x, y, 1010, 150, PANEL, LINE, 6); s.text(x + 18, y + 30, "Weekly trend (OPT-03)", 14, 700)
    s.line(x + 40, y + 130, x + 990, y + 130)
    for w in range(6):
        s.text(x + 60 + w * 170, y + 145, f"Wk {w + 1}", 10, 400, MUTED, "middle")
    pts = [(0, 100), (1, 110), (2, 104), (3, 112), (4, 108), (5, 150)]
    path = " ".join(f"{'M' if i == 0 else 'L'}{x + 60 + w * 170},{y + 122 - (v - 95) * 1.2}" for i, (w, v) in enumerate(pts))
    s.parts.append(f'<path d="{path}" fill="none" stroke="{ACCENT}" stroke-width="2.5"/>')
    for w, v in pts:
        s.circle(x + 60 + w * 170, y + 122 - (v - 95) * 1.2, 4, ACCENT)
    s.pill(x + 860, y + 30, "⚠ Cafeteria +42%", HIGH)
    s.mark(x + 1022, y + 75, "Weekly and monthly trend; points whose weekly weight is more than 30% above their 4-week average are flagged.")
    s.notes_panel(1120, 130, 350)
    s.save("wf4-dashboard-laptop.svg")


# ---------------------------------------------------------------- WF5 (Hafiy)
def wf5_laptop():
    s = Svg(1500, 820, "Wireframe 5: Collection Schedules (Laptop)", "UC-09 · Sustainability Officer · laptop browser · Owner: Hafiy")
    x, y = s.browser(30, 100, 1060, 690, "Schedules")
    x += 24; y += 30
    s.text(x, y + 10, "Collection schedules", 18, 700)
    s.field(x + 600, y - 8, 160, "", "Active", True); s.button(x + 880, y - 8, 130, "+ Add Schedule", True)
    s.mark(x + 1022, y + 9, "Add Schedule opens the form on the right side of the list.")
    y += 44
    cols = [("Point", 180), ("Waste type", 100), ("Days", 120), ("Time", 70), ("Status", 100)]
    s.table(x, y, cols, [
        ["Library Level 1", "Paper", "Mon, Thu", "11:00", ("pill", "ACTIVE", ACCENT)],
        ["FCI Building Lobby", "Plastic", "Tue, Fri", "10:30", ("pill", "ACTIVE", ACCENT)],
        ["Cafeteria", "General", "Mon–Sat", "14:00", ("pill", "ACTIVE", ACCENT)],
        ["Hostel Block A", "Metal", "Wed", "09:00", ("pill", "INACTIVE", MUTED)],
    ], highlight=0)
    s.mark(x + 584, y + 162, "Schedules are deactivated, not deleted; existing tasks and records are kept (A2).")
    fx, fy = x + 600, y
    s.rect(fx, fy, 410, 520, PANEL, ACCENT, 8, 2)
    s.text(fx + 20, fy + 32, "Add schedule", 16, 700)
    s.field(fx + 20, fy + 74, 370, "Recycling point *", "Library Level 1", True)
    s.field(fx + 20, fy + 140, 370, "Waste type *", "Paper", True)
    s.mark(fx + 400, fy + 157, "Only active points with an active bin of this waste type are allowed (E3).")
    s.text(fx + 20, fy + 202, "Days of the week *", 12, 600, MUTED)
    for i, d in enumerate(("Mon", "Tue", "Wed", "Thu", "Fri", "Sat")):
        s.check(fx + 20 + (i % 3) * 120, fy + 232 + (i // 3) * 30, d, d in ("Mon", "Thu"))
    s.mark(fx + 400, fy + 240, "At least one day is required; with none ticked the field is highlighted and nothing is saved (E1). Days are stored one row each (SCHEDULE_DAY).")
    s.field(fx + 20, fy + 316, 170, "Time slot *", "11:00", True)
    s.rect(fx + 20, fy + 370, 370, 56, "#fef2f2", HIGH, 4)
    s.text(fx + 34, fy + 393, "A schedule for Library Level 1 · Paper", 12, 600, HIGH)
    s.text(fx + 34, fy + 412, "on Mon 11:00 already exists.", 12, 400, HIGH)
    s.mark(fx + 400, fy + 398, "Duplicate point, waste type, day and time is rejected with a message (E2).")
    s.button(fx + 20, fy + 450, 120, "Cancel"); s.button(fx + 270, fy + 450, 120, "Save", True)
    s.mark(fx + 400, fy + 467, "Save validates and stores the schedule as Active; tasks are then generated on the chosen days at 06:00 (FR-20). Edits only affect tasks not yet generated (A1).")
    s.notes_panel(1120, 130, 350)
    s.save("wf5-schedules-laptop.svg")


# ---------------------------------------------------------------- WF6 (Hafiy)
def wf6_laptop():
    s = Svg(1500, 700, "Wireframe 6: Task Assignment (Laptop)", "UC-10 · Sustainability Officer · laptop browser · Owner: Hafiy")
    x, y = s.browser(30, 100, 1060, 570, "Tasks")
    x += 24; y += 30
    s.text(x, y + 10, "Task assignment", 18, 700)
    s.field(x + 300, y - 8, 170, "", "Wed 13/01/2027", True); s.mark(x + 482, y + 9, "Officer picks the date; the list shows tasks for that day.")
    y += 44
    s.text(x, y + 8, "Unassigned tasks (4)", 14, 700)
    cols = [("", 40), ("Task", 70), ("Point", 170), ("Waste", 80), ("Time", 60), ("Source", 120), ("Priority", 100)]
    s.table(x, y + 22, cols, [
        [("check", True, None), "T-311", "FCI Building Lobby", "All", "10:30", "Report #1042", ("pill", "HIGH", HIGH)],
        [("check", True, None), "T-312", "Library Level 1", "Paper", "11:00", "Schedule", ("pill", "MEDIUM", MED)],
        [("check", False, None), "T-313", "Cafeteria", "General", "14:00", "Schedule", ("pill", "MEDIUM", MED)],
        [("check", False, None), "T-314", "FOM Building", "Plastic", "15:30", "Schedule", ("pill", "LOW", MUTED)],
    ], highlight=0)
    s.mark(x + 652, y + 76, "Tasks come from schedules (FR-20) or from reports (UC-13). Several can be ticked and assigned at once.")
    y += 230
    s.text(x, y + 8, "Assigned tasks", 14, 700)
    cols2 = [("Task", 70), ("Point", 170), ("Worker", 150), ("Status", 130), ("", 120)]
    s.table(x, y + 22, cols2, [
        ["T-308", "Hostel Block A", "Rahman", ("pill", "ASSIGNED", NOTE), ("btn", "Reassign", False)],
        ["T-309", "Library Level 2", "Kumar", ("pill", "IN PROGRESS", MED), "🔒 Locked"],
    ])
    s.mark(x + 652, y + 76, "A Missed task, or an Assigned task not yet started, can be reassigned; In Progress or Completed tasks are locked (A1, E1). Both workers are notified.")
    wx, wy = x + 700, y - 230
    s.rect(wx, wy, 310, 350, PANEL, LINE, 8)
    s.text(wx + 18, wy + 30, "Active workers", 14, 700)
    for i, (name, n) in enumerate((("Rahman", 3), ("Kumar", 2), ("Mei Ling", 1), ("Faizal", 0))):
        ry = wy + 50 + i * 54
        s.rect(wx + 14, ry, 282, 44, "#ecfdf5" if i == 2 else PANEL, ACCENT if i == 2 else LINE, 6)
        s.radio(wx + 28, ry + 27, name, i == 2)
        s.text(wx + 282, ry + 27, f"{n} task{'s' if n != 1 else ''} today", 12, 400, MUTED, "end")
    s.mark(wx + 306, wy + 110, "Only active workers are listed, with their task count for the day, so work can be balanced (E2).")
    s.button(wx + 14, wy + 280, 282, "Assign 2 tasks to Mei Ling", True, 42)
    s.mark(wx + 306, wy + 301, "Assign sets the tasks to Assigned, logs the change and notifies the worker (FR-21, FR-29).")
    s.notes_panel(1120, 130, 350)
    s.save("wf6-task-assignment-laptop.svg")


# ---------------------------------------------------------------- WF7 (Aidan)
def wf7_iphone():
    s = Svg(1320, 1000, "Wireframe 7: My Reports and Report Detail (iPhone)", "UC-08, OPT-01 · Student/Staff · iPhone (390 × 844) · Owner: Aidan")
    x, y = s.phone(40, 110, "My Reports")
    x += 16; y += 16
    s.rect(x, y, 328, 60, "#ecfdf5", ACCENT, 8)
    s.text(x + 16, y + 26, "⭐ 30 reward points", 15, 700, ACCENT)
    s.text(x + 16, y + 46, "Rank #4 on campus · View leaderboard ›", 12, 400, MUTED)
    s.mark(x + 340, y + 30, "OPT-01: the reporter's total points and rank, linking to the Leaderboard (Wireframe 8).")
    y += 76
    s.button(x, y, 328, "+ Report a Problem", True, 40)
    s.mark(x + 340, y + 20, "Opens the report form (Wireframe 1, UC-07).")
    y += 54
    s.field(x, y, 160, "", "All statuses", True)
    s.mark(x + 172, y + 17, "Filter by status: open (Submitted, Under Review, Assigned) or closed (Resolved, Rejected, Duplicate).")
    y += 48
    reports = [("#R-1042", "FCI Building Lobby", "Overflow · 10:12 today", "SUBMITTED", NOTE, ""),
               ("#R-1031", "Library Level 1", "Full bin · 2 days ago", "ASSIGNED", MED, ""),
               ("#R-1019", "Cafeteria", "Contamination · 5 days ago", "RESOLVED", ACCENT, "+10 pts"),
               ("#R-1007", "FOM Building", "Full bin · 1 week ago", "DUPLICATE", MUTED, "")]
    for i, (rid, point, sub, st, col, pts) in enumerate(reports):
        s.rect(x, y, 328, 72, PANEL, ACCENT if i == 0 else LINE, 8, 2 if i == 0 else 1)
        s.text(x + 14, y + 24, f"{rid} · {point}", 14, 700)
        s.text(x + 14, y + 46, sub, 12, 400, MUTED)
        w = 8 * len(st) + 16
        s.pill(x + 314 - w, y + 26, st, col)
        if pts:
            s.text(x + 314, y + 50, pts, 12, 700, ACCENT, "end")
        s.text(x + 314, y + 64, "›", 14, 400, MUTED, "end")
        if i == 0:
            s.mark(x + 340, y + 36, "Own reports only, newest first, each with its current status (FR-15). Tapping a card opens Report Detail.")
        if i == 2:
            s.mark(x + 340, y + 36, "Resolved reports show the points earned. Rejected and duplicate reports earn none.")
        y += 82

    x, y = s.phone(490, 110, "Report #R-1031", bell=False)
    x += 16; y += 16
    s.pill(x, y + 14, "ASSIGNED", MED)
    s.text(x, y + 46, "Library Level 1 · Bin B-021 Paper", 15, 700)
    s.text(x, y + 66, "Full bin · submitted 07/01/2027 09:15", 12, 400, MUTED)
    y += 84
    s.rect(x, y, 328, 110, FILL, LINE, 6); s.text(x + 164, y + 60, "[ photo ]", 13, 400, MUTED, "middle")
    y += 122
    s.text(x, y + 4, "“Paper bin is full and bags are left on the floor.”", 12, 400, INK)
    y += 30
    s.text(x, y, "Status history", 14, 700)
    s.mark(x + 340, y - 4, "Every status change with its time and who made it, newest at the bottom (FR-14, NFR-09).")
    hist = [("Submitted", "07/01 09:15", "You", True), ("Under Review", "07/01 10:02", "Officer Siti", True),
            ("Assigned", "07/01 10:20", "Officer Siti · task T-298", True), ("Resolved", "", "Waiting for collection", False)]
    y += 20
    for i, (st, t, who, done) in enumerate(hist):
        cy = y + i * 52
        if i < len(hist) - 1:
            s.line(x + 9, cy + 10, x + 9, cy + 52, ACCENT if hist[i + 1][3] else LINE, 2)
        s.circle(x + 9, cy + 6, 7, ACCENT if done else PANEL, ACCENT if done else LINE)
        s.text(x + 28, cy + 11, st, 13, 700, INK if done else MUTED)
        if t:
            s.text(x + 328, cy + 11, t, 12, 400, MUTED, "end")
        s.text(x + 28, cy + 30, who, 12, 400, MUTED)
    s.mark(x + 340, y + 160, "Next step shown greyed out. When the collection task is completed, the report becomes Resolved automatically (FR-25) and the reporter is notified.")
    s.notes_panel(930, 140, 370)
    s.save("wf7-my-reports-iphone.svg")


# ---------------------------------------------------------------- WF8 (Aidan)
def wf8_iphone():
    s = Svg(900, 1000, "Wireframe 8: Leaderboard (iPhone)", "OPT-01 · Student/Staff · iPhone (390 × 844) · Owner: Aidan")
    x, y = s.phone(40, 110, "Leaderboard")
    x += 16; y += 16
    s.rect(x, y, 328, 34, FILL, LINE, 17)
    s.rect(x + 2, y + 2, 162, 30, PANEL, LINE, 15)
    s.text(x + 83, y + 22, "This month", 12, 700, INK, "middle")
    s.text(x + 246, y + 22, "All time", 12, 400, MUTED, "middle")
    s.mark(x + 340, y + 17, "Switch between points earned this month and all-time totals.")
    y += 52
    s.text(x, y, "10 points for every report that is resolved.", 12, 400, MUTED)
    s.mark(x + 340, y - 4, "The rule is shown on the page. Only resolved reports earn points, not rejected or duplicate ones (OPT-01).")
    y += 18
    board = [("1", "Nur Aisyah", "8 reports", "80"), ("2", "Jason Lim", "6 reports", "60"),
             ("3", "Farhan", "4 reports", "40"), ("4", "You (Dev)", "3 reports", "30"),
             ("5", "Priya", "2 reports", "20"), ("6", "Hakim", "1 report", "10")]
    for i, (rank, name, n, pts) in enumerate(board):
        me = name.startswith("You")
        s.rect(x, y, 328, 56, "#ecfdf5" if me else PANEL, ACCENT if me else LINE, 8, 2 if me else 1)
        medal = {"1": "#f59e0b", "2": "#9ca3af", "3": "#b45309"}.get(rank)
        s.circle(x + 26, y + 28, 15, medal if medal else FILL, "none" if medal else LINE)
        s.text(x + 26, y + 33, rank, 13, 700, "#fff" if medal else MUTED, "middle")
        s.text(x + 54, y + 25, name, 14, 700)
        s.text(x + 54, y + 44, n + " resolved", 12, 400, MUTED)
        s.text(x + 314, y + 34, pts + " pts", 14, 700, ACCENT, "end")
        if i == 0:
            s.mark(x + 340, y + 28, "Ranked by total points, worked out by summing REWARD_TRANSACTION (no stored total to go out of sync).")
        if me:
            s.mark(x + 340, y + 28, "The signed-in user's row is highlighted so they can see their own rank.")
        y += 64
    s.text(x + 164, y + 14, "Showing top 20 · names only, no student IDs", 11, 400, MUTED, "middle")
    s.mark(x + 340, y + 10, "Only display names are shown, so no student ID or email is exposed to other users.")
    s.notes_panel(500, 140, 370)
    s.save("wf8-leaderboard-iphone.svg")



# ================================================================ second device versions
# ---------------------------------------------------------------- WF1 laptop (Aidan)
def wf1_laptop():
    s = Svg(1500, 820, "Wireframe 1: Report a Problem (Laptop)", "UC-07 · Student/Staff · laptop browser · Owner: Aidan")
    x, y = s.browser(30, 100, 1060, 690, "Report a Problem", STUDENT_NAV, "Dev (Student)")
    x += 24; y += 30
    s.text(x, y + 10, "Report a Problem", 18, 700)
    s.text(x, y + 34, "Tell the sustainability office about a bin or waste problem.", 13, 400, MUTED)
    y += 76
    s.field(x, y, 470, "Recycling point *", "FCI Building Lobby", True)
    s.mark(x + 482, y + 17, "Point and bin are pre-filled when the form is opened by scanning a bin's QR code (FR-11).")
    s.field(x + 520, y, 470, "Bin (optional)", "Plastic · B-014", True)
    y += 70
    s.text(x, y, "Category *", 12, 600, MUTED)
    s.mark(x + 482, y + 30, "Category is required; if missing, the field is highlighted and the report is not submitted (E2).")
    for i, c in enumerate(("Full bin", "Overflow", "Damaged bin", "Contamination", "Illegal dumping", "Other")):
        s.radio(x + (i % 3) * 155, y + 28 + (i // 3) * 28, c, c == "Overflow")
    y += 96
    s.field(x, y, 470, "Description", "Bags piled next to the bin…", h=120)
    s.text(x + 466, y + 114, "28 / 500", 11, 400, MUTED, "end")
    s.mark(x + 482, y + 60, "Free text, maximum 500 characters, with a live counter.")
    s.text(x + 520, y - 8, "Photo (optional)", 12, 600, MUTED)
    s.rect(x + 520, y, 470, 120, FILL, LINE, 6, dash="6 4")
    s.text(x + 755, y + 56, "📷  Drag a photo here or click to upload", 13, 600, MUTED, "middle")
    s.text(x + 755, y + 78, "JPG or PNG, max 5 MB", 12, 400, MUTED, "middle")
    s.mark(x + 1002, y + 60, "JPG or PNG only, maximum 5 MB (NFR-04). An invalid file is rejected and the other fields stay filled in (E1).")
    y += 150
    s.rect(x, y, 990, 56, "#fffbeb", MED, 6)
    s.text(x + 16, y + 24, "Possible duplicate: report #R-1040 (Overflow, B-014) was submitted 2 hours ago.", 13, 600, MED)
    s.text(x + 16, y + 44, "You can still submit if this is a different problem.", 12, 400, MED)
    y += 76
    s.button(x + 770, y, 220, "SUBMIT REPORT", True, 44)
    s.button(x + 640, y, 118, "Cancel", False, 44)
    s.mark(x + 1002, y + 22, "If an open report for the same bin and category exists from the last 24 hours, the page warns and asks 'Submit anyway?' (FR-18).")
    s.notes_panel(1120, 130, 350)
    s.save("wf1-report-a-problem-laptop.svg")


# ---------------------------------------------------------------- WF2 iPhone (Aidan)
def wf2_iphone():
    s = Svg(1320, 1000, "Wireframe 2: Reports Queue and Review (iPhone)", "UC-13 · Sustainability Officer · iPhone (390 × 844) · Owner: Aidan")
    x, y = s.phone(40, 110, "Reports")
    x += 16; y += 16
    s.field(x, y, 100, "", "Open", True); s.field(x + 108, y, 112, "", "All points", True); s.field(x + 228, y, 100, "", "Priority", True)
    s.mark(x + 340, y + 17, "Filters by status, point and priority; the list is sorted newest and highest priority first.")
    y += 50
    cards = [("#1042", "FCI Building Lobby", "Overflow · 10:12 today", "HIGH", HIGH, "SUBMITTED", NOTE),
             ("#1041", "Library Level 1", "Full bin · 09:40 today", "MEDIUM", MED, "UNDER REVIEW", MED),
             ("#1037", "Cafeteria", "Contamination · yesterday", "LOW", MUTED, "SUBMITTED", NOTE)]
    for i, (rid, pt, sub, pr, pc, st, sc) in enumerate(cards):
        s.rect(x, y, 328, 92, PANEL, ACCENT if i == 0 else LINE, 8, 2 if i == 0 else 1)
        s.text(x + 14, y + 26, f"{rid} · {pt}", 14, 700)
        s.text(x + 14, y + 48, sub, 12, 400, MUTED)
        w = s.pill(x + 14, y + 76, pr, pc); s.pill(x + 22 + w, y + 76, st, sc)
        s.text(x + 314, y + 52, "›", 16, 400, MUTED, "end")
        y += 102
    s.text(x + 164, y + 14, "Tap a report to review it", 12, 400, MUTED, "middle")

    x, y = s.phone(490, 110, "Report #1042", bell=False)
    x += 16; y += 16
    w = s.pill(x, y + 14, "HIGH", HIGH); s.pill(x + w + 8, y + 14, "SUBMITTED", NOTE)
    s.text(x, y + 46, "FCI Building Lobby · Bin B-014 Plastic", 14, 700)
    s.text(x, y + 66, "Reporter: Dev (student) · 10:12 today", 12, 400, MUTED)
    y += 82
    s.rect(x, y, 328, 120, FILL, LINE, 6); s.text(x + 164, y + 64, "[ photo ]", 13, 400, MUTED, "middle")
    y += 136
    s.text(x, y, "“Bags piled next to the bin, overflowing", 12); s.text(x, y + 18, "onto the floor.”", 12)
    y += 50
    s.field(x, y, 328, "Priority", "High", True)
    s.mark(x + 340, y + 17, "Officer sets priority (Low, Medium, High) while the report is Under Review.")
    y += 52
    s.button(x, y, 328, "Create collection task", True, 40)
    y += 50
    s.button(x, y, 160, "Resolve"); s.button(x + 168, y, 160, "Reject")
    y += 44
    s.button(x, y, 328, "Mark duplicate of #___")
    s.mark(x + 340, y - 10, "Create task (goes to Task Assignment, UC-10), resolve with a note, close as duplicate, or reject with a reason. Reports are never deleted (FR-17).")
    y += 60
    s.text(x, y, "Status history", 13, 700)
    s.text(x, y + 22, "Submitted 10:12 → Under Review 10:20 (Siti)", 12, 400, MUTED)
    s.mark(x + 340, y + 12, "Every status change is shown with who made it and when (NFR-09).")
    s.notes_panel(930, 140, 370)
    s.save("wf2-reports-queue-iphone.svg")


# ---------------------------------------------------------------- WF3 laptop (Hafiy)
def wf3_laptop():
    s = Svg(1500, 820, "Wireframe 3: Today's Tasks and Record Collection (Laptop)", "UC-11, UC-12, OPT-04 · Collection Worker · laptop browser · Owner: Hafiy")
    x, y = s.browser(30, 100, 1060, 690, "Today's Tasks", WORKER_NAV, "Mei Ling (Worker)")
    x += 24; y += 30
    s.text(x, y + 10, "Today's tasks · Wed 13 Jan", 18, 700)
    s.rect(x + 300, y - 8, 250, 34, FILL, LINE, 17); s.rect(x + 302, y - 6, 120, 30, PANEL, LINE, 15)
    s.text(x + 362, y + 14, "Today", 12, 700, INK, "middle"); s.text(x + 486, y + 14, "Upcoming (7 days)", 12, 400, MUTED, "middle")
    s.mark(x + 562, y + 9, "Today is the worker's home page; the Upcoming tab lists tasks for the next 7 days (FR-22).")
    y += 44
    s.button(x, y, 230, "🧭  Suggest visiting order")
    s.mark(x + 242, y + 17, "OPT-04: re-lists today's open tasks in nearest-neighbour order from the facilities office. It is only a suggestion and changes no task.")
    y += 50
    cols = [("#", 34), ("Point", 160), ("Waste", 70), ("Time", 56), ("Source", 110), ("Priority", 90), ("", 80)]
    s.table(x, y, cols, [
        ["1", "FCI Building Lobby", "All", "10:30", "Report #1042", ("pill", "HIGH", HIGH), ("btn", "Start", True)],
        ["2", "Library Level 1", "Paper", "11:00", "Schedule", ("pill", "MEDIUM", MED), ("btn", "Start", False)],
        ["3", "Cafeteria", "General", "14:00", "Schedule", ("pill", "MEDIUM", MED), ("btn", "Start", False)],
    ], row_h=40, highlight=0)
    s.mark(x + 612, y + 60, "Each row shows point, waste type, time slot, source (schedule or report) and priority, sorted by time then priority.")
    s.text(x + 300, y + 180, "3 tasks · 0 completed", 12, 400, MUTED, "middle")
    px, py = x + 640, y - 94
    s.rect(px, py, 370, 560, PANEL, ACCENT, 8, 2)
    s.text(px + 18, py + 30, "Task T-311 · FCI Building Lobby", 15, 700)
    s.pill(px + 18, py + 56, "IN PROGRESS", MED); s.text(px + 140, py + 57, "Started 10:34", 12, 400, MUTED)
    s.mark(px + 382, py + 50, "Clicking Start sets the task to In Progress and records the start time (UC-12 step 1).")
    by = py + 80
    for bin_name, kg in (("Bin B-014 · Plastic", "6.4"), ("Bin B-015 · Paper", "3.1")):
        s.rect(px + 18, by, 334, 104, FILL, LINE, 8)
        s.text(px + 32, by + 24, bin_name, 14, 700)
        s.field(px + 32, by + 54, 140, "Weight (kg)", kg); s.field(px + 188, by + 54, 150, "Status after", "Empty", True)
        if kg == "6.4":
            s.mark(px + 382, by + 70, "Weight per bin, 0–500 kg (E1), and fill status after collection. Choosing Damaged raises a High-priority report (A1).")
        by += 116
    s.field(px + 18, by + 22, 334, "Remarks", "", h=60)
    by += 104
    s.button(px + 18, by, 120, "Missed"); s.button(px + 150, by, 202, "COMPLETE", True)
    s.mark(px + 382, by + 17, "Complete saves all weights and bin updates in one transaction and resolves the linked report (FR-25, NFR-10). Missed needs a reason.")
    s.notes_panel(1120, 130, 350)
    s.save("wf3-todays-tasks-laptop.svg")


# ---------------------------------------------------------------- WF4 iPhone (Tian Yang)
def wf4_iphone():
    s = Svg(1320, 1000, "Wireframe 4: Performance Dashboard (iPhone)", "UC-14, UC-15, OPT-03 · Sustainability Officer · iPhone (390 × 844) · Owner: Tian Yang")
    x, y = s.phone(40, 110, "Dashboard")
    x += 16; y += 16
    s.field(x, y, 328, "", "01/01/2027 – 31/01/2027", True)
    s.mark(x + 340, y + 17, "Date range applies to every figure on the page (FR-26).")
    y += 50
    for i, (label, val, col) in enumerate((("Collected", "1,284.5 kg", INK), ("Open reports", "12", INK), ("Overdue tasks", "3", HIGH), ("Avg resolution", "5.2 h", INK))):
        tx, ty = x + (i % 2) * 168, y + (i // 2) * 88
        s.rect(tx, ty, 160, 78, PANEL, LINE, 6)
        s.text(tx + 12, ty + 26, label, 11, 600, MUTED); s.text(tx + 12, ty + 60, val, 22, 700, col)
    s.mark(x + 340, y + 88, "Open reports, overdue tasks (not done by end of scheduled day) and average report resolution time (FR-27).")
    y += 186
    s.rect(x, y, 328, 220, PANEL, LINE, 6); s.text(x + 14, y + 28, "Weight by waste type (kg)", 13, 700)
    for i, (t, kg) in enumerate((("Paper", 520), ("Plastic", 360), ("General", 200), ("Metal", 120), ("Glass", 84))):
        by = y + 50 + i * 32
        s.text(x + 14, by + 14, t, 12, 400, MUTED); s.rect(x + 76, by, kg * 0.4, 20, ACCENT, "none", 3)
        s.text(x + 84 + kg * 0.4, by + 15, f"{kg}", 12, 600)

    x, y = s.phone(490, 110, "Dashboard", bell=False)
    x += 16; y += 16
    s.rect(x, y, 328, 210, PANEL, LINE, 6); s.text(x + 14, y + 28, "Top points by weight", 13, 700)
    for i, (p, kg) in enumerate((("Library Level 1", "310 kg"), ("FCI Building Lobby", "205 kg"), ("Cafeteria", "190 kg"), ("Hostel Block A", "142 kg"), ("FOM Building", "118 kg"))):
        s.text(x + 14, y + 60 + i * 32, f"{i + 1}.  {p}", 13); s.text(x + 314, y + 60 + i * 32, kg, 13, 600, INK, "end")
    y += 226
    s.rect(x, y, 328, 200, PANEL, LINE, 6); s.text(x + 14, y + 28, "Weekly trend (OPT-03)", 13, 700)
    s.pill(x + 14, y + 56, "⚠ Cafeteria +42%", HIGH)
    s.line(x + 14, y + 180, x + 314, y + 180)
    pts = [(0, 100), (1, 110), (2, 104), (3, 112), (4, 108), (5, 150)]
    path = " ".join(f"{'M' if i == 0 else 'L'}{x + 30 + w * 54},{y + 170 - (v - 95) * 1.5}" for i, (w, v) in enumerate(pts))
    s.parts.append(f'<path d="{path}" fill="none" stroke="{ACCENT}" stroke-width="2.5"/>')
    for w, v in pts:
        s.circle(x + 30 + w * 54, y + 170 - (v - 95) * 1.5, 4, ACCENT)
    s.mark(x + 340, y + 100, "Weekly and monthly trend; points whose weekly weight is more than 30% above their 4-week average are flagged.")
    y += 220
    s.button(x, y, 328, "Export report ▾", True, 44)
    s.mark(x + 340, y + 22, "Export the monthly report as PDF or raw data as CSV (UC-15, FR-28).")
    s.notes_panel(930, 140, 370)
    s.save("wf4-dashboard-iphone.svg")


# ---------------------------------------------------------------- WF5 iPhone (Hafiy)
def wf5_iphone():
    s = Svg(1320, 1000, "Wireframe 5: Collection Schedules (iPhone)", "UC-09 · Sustainability Officer · iPhone (390 × 844) · Owner: Hafiy")
    x, y = s.phone(40, 110, "Schedules")
    x += 16; y += 16
    s.field(x, y, 150, "", "Active", True); s.button(x + 160, y, 168, "+ Add Schedule", True)
    s.mark(x + 340, y + 17, "Add Schedule opens the form on its own screen.")
    y += 50
    rows = [("Library Level 1", "Paper", "Mon, Thu · 11:00", "ACTIVE", ACCENT), ("FCI Building Lobby", "Plastic", "Tue, Fri · 10:30", "ACTIVE", ACCENT),
            ("Cafeteria", "General", "Mon–Sat · 14:00", "ACTIVE", ACCENT), ("Hostel Block A", "Metal", "Wed · 09:00", "INACTIVE", MUTED)]
    for pt, wt, days, st, col in rows:
        s.rect(x, y, 328, 76, PANEL, LINE, 8)
        s.text(x + 14, y + 26, f"{pt} · {wt}", 14, 700)
        s.text(x + 14, y + 50, days, 12, 400, MUTED)
        w = 8 * len(st) + 16
        s.pill(x + 314 - w, y + 51, st, col)
        if st == "INACTIVE":
            s.mark(x + 340, y + 38, "Schedules are deactivated, not deleted; existing tasks and records are kept (A2).")
        y += 86

    x, y = s.phone(490, 110, "Add schedule", bell=False)
    x += 16; y += 30
    s.field(x, y, 328, "Recycling point *", "Library Level 1", True)
    y += 66
    s.field(x, y, 328, "Waste type *", "Paper", True)
    s.mark(x + 340, y + 17, "Only active points with an active bin of this waste type are allowed (E3).")
    y += 62
    s.text(x, y, "Days of the week *", 12, 600, MUTED)
    for i, d in enumerate(("Mon", "Tue", "Wed", "Thu", "Fri", "Sat")):
        on = d in ("Mon", "Thu")
        s.rect(x + i * 55, y + 12, 49, 34, ACCENT if on else PANEL, ACCENT if on else LINE, 17)
        s.text(x + i * 55 + 24.5, y + 34, d, 12, 700 if on else 400, "#fff" if on else INK, "middle")
    s.mark(x + 340, y + 29, "At least one day is required; with none picked the field is highlighted and nothing is saved (E1). Days are stored one row each (SCHEDULE_DAY).")
    y += 84
    s.field(x, y, 328, "Time slot *", "11:00", True)
    y += 54
    s.rect(x, y, 328, 56, "#fef2f2", HIGH, 4)
    s.text(x + 14, y + 23, "A schedule for Library Level 1 · Paper", 12, 600, HIGH)
    s.text(x + 14, y + 42, "on Mon 11:00 already exists.", 12, 400, HIGH)
    s.mark(x + 340, y + 28, "Duplicate point, waste type, day and time is rejected with a message (E2).")
    y += 80
    s.button(x, y, 328, "Save", True, 44)
    s.button(x, y + 54, 328, "Cancel", False, 40)
    s.mark(x + 340, y + 22, "Save validates and stores the schedule as Active; tasks are then generated on the chosen days at 06:00 (FR-20). Edits only affect tasks not yet generated (A1).")
    s.notes_panel(930, 140, 370)
    s.save("wf5-schedules-iphone.svg")


# ---------------------------------------------------------------- WF6 iPhone (Hafiy)
def wf6_iphone():
    s = Svg(1320, 1000, "Wireframe 6: Task Assignment (iPhone)", "UC-10 · Sustainability Officer · iPhone (390 × 844) · Owner: Hafiy")
    x, y = s.phone(40, 110, "Task assignment")
    x += 16; y += 16
    s.field(x, y, 328, "", "Wed 13/01/2027", True)
    s.mark(x + 340, y + 17, "Officer picks the date; the list shows tasks for that day.")
    y += 50
    s.text(x, y + 8, "Unassigned tasks (4)", 14, 700)
    y += 22
    tasks = [(True, "T-311 · FCI Building Lobby", "All · 10:30 · Report #1042", "HIGH", HIGH), (True, "T-312 · Library Level 1", "Paper · 11:00 · Schedule", "MEDIUM", MED),
             (False, "T-313 · Cafeteria", "General · 14:00 · Schedule", "MEDIUM", MED), (False, "T-314 · FOM Building", "Plastic · 15:30 · Schedule", "LOW", MUTED)]
    for i, (on, name, sub, pr, col) in enumerate(tasks):
        s.rect(x, y, 328, 66, "#ecfdf5" if on else PANEL, ACCENT if on else LINE, 8)
        s.check(x + 14, y + 30, "", on)
        s.text(x + 40, y + 28, name, 13, 700); s.text(x + 40, y + 48, sub, 12, 400, MUTED)
        w = 8 * len(pr) + 16
        s.pill(x + 314 - w, y + 50, pr, col)
        if i == 0:
            s.mark(x + 340, y + 33, "Tasks come from schedules (FR-20) or from reports (UC-13). Several can be ticked and assigned at once.")
        y += 74
    y += 10
    s.button(x, y, 328, "Choose worker (2 selected)", True, 44)

    x, y = s.phone(490, 110, "Assign 2 tasks", bell=False)
    x += 16; y += 16
    s.text(x, y + 8, "Active workers", 14, 700)
    y += 22
    for i, (name, n) in enumerate((("Rahman", 3), ("Kumar", 2), ("Mei Ling", 1), ("Faizal", 0))):
        s.rect(x, y, 328, 48, "#ecfdf5" if i == 2 else PANEL, ACCENT if i == 2 else LINE, 6)
        s.radio(x + 14, y + 29, name, i == 2)
        s.text(x + 314, y + 29, f"{n} task{'s' if n != 1 else ''} today", 12, 400, MUTED, "end")
        y += 56
    s.mark(x + 340, y - 140, "Only active workers are listed, with their task count for the day, so work can be balanced (E2).")
    y += 6
    s.button(x, y, 328, "Assign to Mei Ling", True, 44)
    s.mark(x + 340, y + 22, "Assign sets the tasks to Assigned, logs the change and notifies the worker (FR-21, FR-29).")
    y += 70
    s.text(x, y, "Already assigned", 14, 700)
    y += 14
    for tid, pt, wk, st, col, locked in (("T-308", "Hostel Block A", "Rahman", "ASSIGNED", NOTE, False), ("T-309", "Library Level 2", "Kumar", "IN PROGRESS", MED, True)):
        s.rect(x, y, 328, 62, PANEL, LINE, 8)
        s.text(x + 14, y + 26, f"{tid} · {pt}", 13, 700); s.text(x + 14, y + 47, wk, 12, 400, MUTED)
        if locked:
            s.text(x + 314, y + 26, "🔒 Locked", 12, 600, MUTED, "end")
        else:
            s.button(x + 224, y + 14, 90, "Reassign", False, 30)
        s.pill(x + 96, y + 48, st, col)
        y += 70
    s.mark(x + 340, y - 70, "A Missed task, or an Assigned task not yet started, can be reassigned; In Progress or Completed tasks are locked (A1, E1). Both workers are notified.")
    s.notes_panel(930, 140, 370)
    s.save("wf6-task-assignment-iphone.svg")


# ---------------------------------------------------------------- WF7 laptop (Aidan)
def wf7_laptop():
    s = Svg(1500, 820, "Wireframe 7: My Reports and Report Detail (Laptop)", "UC-08, OPT-01 · Student/Staff · laptop browser · Owner: Aidan")
    x, y = s.browser(30, 100, 1060, 690, "My Reports", STUDENT_NAV, "Dev (Student)")
    x += 24; y += 30
    s.text(x, y + 10, "My reports", 18, 700)
    s.button(x + 400, y - 8, 190, "+ Report a Problem", True)
    s.mark(x + 602, y + 9, "Opens the report form (Wireframe 1, UC-07).")
    y += 40
    s.rect(x, y, 590, 56, "#ecfdf5", ACCENT, 8)
    s.text(x + 16, y + 25, "⭐ 30 reward points", 15, 700, ACCENT)
    s.text(x + 16, y + 44, "Rank #4 on campus · View leaderboard ›", 12, 400, MUTED)
    s.mark(x + 602, y + 28, "OPT-01: the reporter's total points and rank, linking to the Leaderboard (Wireframe 8).")
    y += 72
    s.field(x, y, 170, "", "All statuses", True)
    s.mark(x + 182, y + 17, "Filter by status: open (Submitted, Under Review, Assigned) or closed (Resolved, Rejected, Duplicate).")
    y += 48
    cols = [("ID", 76), ("Point", 160), ("Category", 110), ("Status", 140), ("Points", 104)]
    s.table(x, y, cols, [
        ["#R-1042", "FCI Building Lobby", "Overflow", ("pill", "SUBMITTED", NOTE), "–"],
        ["#R-1031", "Library Level 1", "Full bin", ("pill", "ASSIGNED", MED), "–"],
        ["#R-1019", "Cafeteria", "Contamination", ("pill", "RESOLVED", ACCENT), "+10"],
        ["#R-1007", "FOM Building", "Full bin", ("pill", "DUPLICATE", MUTED), "–"],
    ], row_h=40, highlight=1)
    s.mark(x + 602, y + 80, "Own reports only, newest first, each with its current status (FR-15). Clicking a row opens its detail on the right.")
    s.mark(x + 602, y + 140, "Resolved reports show the points earned. Rejected and duplicate reports earn none.")
    px, py = x + 640, y - 160
    s.rect(px, py, 370, 560, PANEL, ACCENT, 8, 2)
    s.text(px + 18, py + 30, "Report #R-1031", 15, 700); s.pill(px + 250, py + 30, "ASSIGNED", MED)
    s.text(px + 18, py + 54, "Library Level 1 · Bin B-021 Paper · Full bin", 12, 400, MUTED)
    s.rect(px + 18, py + 70, 334, 110, FILL, LINE, 6); s.text(px + 185, py + 130, "[ photo ]", 13, 400, MUTED, "middle")
    s.text(px + 18, py + 204, "“Paper bin is full and bags are left on the floor.”", 12)
    s.text(px + 18, py + 240, "Status history", 14, 700)
    s.mark(px + 382, py + 236, "Every status change with its time and who made it, newest at the bottom (FR-14, NFR-09).")
    hist = [("Submitted", "07/01 09:15", "You", True), ("Under Review", "07/01 10:02", "Officer Siti", True),
            ("Assigned", "07/01 10:20", "Officer Siti · task T-298", True), ("Resolved", "", "Waiting for collection", False)]
    hy = py + 262
    for i, (st, t, who, done) in enumerate(hist):
        cy = hy + i * 56
        if i < len(hist) - 1:
            s.line(px + 27, cy + 10, px + 27, cy + 56, ACCENT if hist[i + 1][3] else LINE, 2)
        s.circle(px + 27, cy + 6, 7, ACCENT if done else PANEL, ACCENT if done else LINE)
        s.text(px + 46, cy + 11, st, 13, 700, INK if done else MUTED)
        if t:
            s.text(px + 352, cy + 11, t, 12, 400, MUTED, "end")
        s.text(px + 46, cy + 30, who, 12, 400, MUTED)
    s.mark(px + 382, hy + 174, "Next step shown greyed out. When the collection task is completed, the report becomes Resolved automatically (FR-25) and the reporter is notified.")
    s.notes_panel(1120, 130, 350)
    s.save("wf7-my-reports-laptop.svg")


# ---------------------------------------------------------------- WF8 laptop (Aidan)
def wf8_laptop():
    s = Svg(1500, 820, "Wireframe 8: Leaderboard (Laptop)", "OPT-01 · Student/Staff · laptop browser · Owner: Aidan")
    x, y = s.browser(30, 100, 1060, 690, "Leaderboard", STUDENT_NAV, "Dev (Student)")
    x += 24; y += 30
    s.text(x, y + 10, "Recycling leaderboard", 18, 700)
    s.rect(x + 360, y - 8, 250, 34, FILL, LINE, 17); s.rect(x + 362, y - 6, 124, 30, PANEL, LINE, 15)
    s.text(x + 424, y + 14, "This month", 12, 700, INK, "middle"); s.text(x + 548, y + 14, "All time", 12, 400, MUTED, "middle")
    s.mark(x + 622, y + 9, "Switch between points earned this month and all-time totals.")
    y += 40
    s.text(x, y, "10 points for every report that is resolved.", 13, 400, MUTED)
    s.mark(x + 290, y - 4, "The rule is shown on the page. Only resolved reports earn points, not rejected or duplicate ones (OPT-01).")
    y += 20
    cols = [("Rank", 70), ("Name", 250), ("Reports resolved", 160), ("Points", 130)]
    s.table(x, y, cols, [
        ["1", "Nur Aisyah", "8", "80 pts"], ["2", "Jason Lim", "6", "60 pts"], ["3", "Farhan", "4", "40 pts"],
        ["4", "You (Dev)", "3", "30 pts"], ["5", "Priya", "2", "20 pts"], ["6", "Hakim", "1", "10 pts"],
    ], row_h=42, highlight=3)
    for i, col in enumerate(("#f59e0b", "#9ca3af", "#b45309")):
        s.circle(x + 54, y + 42 * (i + 1) + 21, 6, col)
    s.mark(x + 622, y + 64, "Ranked by total points, worked out by summing REWARD_TRANSACTION (no stored total to go out of sync).")
    s.mark(x + 622, y + 190, "The signed-in user's row is highlighted so they can see their own rank.")
    y += 42 * 7 + 24
    s.text(x, y, "Showing top 20 · names only, no student IDs", 12, 400, MUTED)
    s.mark(x + 290, y - 4, "Only display names are shown, so no student ID or email is exposed to other users.")
    cx, cy = x + 660, y - 362
    s.rect(cx, cy, 350, 200, "#ecfdf5", ACCENT, 8)
    s.text(cx + 20, cy + 34, "Your position", 14, 700)
    s.text(cx + 20, cy + 84, "#4", 40, 700, ACCENT); s.text(cx + 110, cy + 84, "30 points", 18, 700)
    s.text(cx + 20, cy + 120, "1 more resolved report to reach #3.", 12, 400, MUTED)
    s.button(cx + 20, cy + 144, 310, "+ Report a Problem", True)
    s.notes_panel(1120, 130, 350)
    s.save("wf8-leaderboard-laptop.svg")

# ================================================================ WF9 to WF13 (screens added 19/12/2026)
def toggle(s, x, y, on=True):
    s.rect(x, y, 44, 24, ACCENT if on else FILL, ACCENT if on else LINE, 12)
    s.circle(x + 32 if on else x + 12, y + 12, 9, PANEL, "none" if on else LINE)


def error_field(s, x, y, w, label, value, msg):
    s.field(x, y, w, label, value)
    s.rect(x, y, w, 34, "none", HIGH, 4, 2)
    s.text(x, y + 50, msg, 11, 600, HIGH)


def pin(s, x, y, color, label=None, selected=False):
    if selected:
        s.circle(x, y, 20, color + "33", color)
    s.circle(x, y, 12, color)
    s.circle(x, y, 4, PANEL)
    if label:
        s.text(x, y + 28, label, 11, 600, INK, "middle")


def campus_map(s, x, y, w, h, scale=1.0, labels=True):
    """Simple campus map: roads, buildings and coloured pins. Returns the selected pin centre."""
    s.rect(x, y, w, h, "#eef2ee", LINE, 6)
    s.line(x, y + h * 0.55, x + w, y + h * 0.55, "#d1d5db", 10 * scale)
    s.line(x + w * 0.42, y, x + w * 0.42, y + h, "#d1d5db", 10 * scale)
    blocks = [(0.06, 0.08, 0.26, 0.18, "FCI"), (0.52, 0.08, 0.3, 0.2, "Library"), (0.08, 0.66, 0.24, 0.2, "Cafeteria"),
              (0.55, 0.66, 0.2, 0.22, "FOM"), (0.8, 0.36, 0.16, 0.14, "Hostel A")]
    for bx, by, bw, bh, name in blocks:
        s.rect(x + w * bx, y + h * by, w * bw, h * bh, "#e5e7eb", LINE, 4)
        if labels:
            s.text(x + w * (bx + bw / 2), y + h * by + 16, name, 11, 400, MUTED, "middle")
    pins = [(0.19, 0.3, ACCENT, "FCI Lobby"), (0.67, 0.32, MED, "Library L1"), (0.2, 0.9, HIGH, "Cafeteria"),
            (0.65, 0.92, ACCENT, "FOM"), (0.88, 0.54, MED, "Hostel A")]
    for i, (px, py, col, name) in enumerate(pins):
        pin(s, x + w * px, y + h * py - 14, col, name if labels else None, selected=(i == 1))
    s.rect(x + w * 0.3 - 9, y + h * 0.45 - 9, 18, 18, INK, "none", 3)
    if labels:
        s.text(x + w * 0.3 + 14, y + h * 0.45 + 4, "Facilities office", 11, 600, INK)
    return x + w * 0.67, y + h * 0.32 - 14


def map_legend(s, x, y):
    for i, (col, name) in enumerate(((ACCENT, "OK"), (MED, "Full"), (HIGH, "Overflowing / damaged"))):
        s.circle(x + 6, y - 4, 6, col)
        s.text(x + 18, y, name, 12, 400, MUTED)
        x += 18 + 8 * len(name) + 18


def collection_steps(s, x, y, w, current=1):
    steps = ("Scheduled", "In Progress", "Collected")
    gap = w / 2
    for i, st in enumerate(steps):
        cx = x + gap * i
        if i < 2:
            s.line(cx, y, cx + gap, y, ACCENT if i < current else LINE, 3)
    for i, st in enumerate(steps):
        cx = x + gap * i
        done = i <= current
        s.circle(cx, y, 8, ACCENT if done else PANEL, ACCENT if done else LINE)
        s.text(cx, y + 24, st, 11, 700 if i == current else 400, INK if done else MUTED, "middle")


# ---------------------------------------------------------------- WF9 Login and Register (Adam)
def wf9_laptop():
    s = Svg(1500, 820, "Wireframe 9: Log In, Register and Forgot Password (Laptop)", "UC-01, UC-02 · All users · laptop browser · Owner: Adam")
    s.browser(30, 100, 1060, 690, "", guest=True)
    cx, cy = 90, 220
    s.rect(cx, cy, 400, 430, PANEL, LINE, 10)
    s.text(cx + 30, cy + 46, "Log in", 22, 700)
    s.text(cx + 30, cy + 70, "Use your MMU email and password.", 13, 400, MUTED)
    s.rect(cx + 30, cy + 88, 340, 48, "#fef2f2", HIGH, 6)
    s.text(cx + 44, cy + 108, "Wrong email or password. 2 tries left before", 12, 600, HIGH)
    s.text(cx + 44, cy + 126, "the account is locked for 15 minutes.", 12, 400, HIGH)
    s.mark(cx + 422, cy + 112, "After 5 failed attempts in a row the account is locked for 15 minutes; the message counts down the tries left (FR-04).")
    s.field(cx + 30, cy + 180, 340, "MMU email", "ali@student.mmu.edu.my")
    s.field(cx + 30, cy + 246, 340, "Password", "**********")
    s.text(cx + 370, cy + 300, "Forgot password?", 12, 600, NOTE, "end")
    s.mark(cx + 422, cy + 296, "Opens Forgot Password: the user enters their email and gets a reset link that is valid for 30 minutes (FR-05).")
    s.button(cx + 30, cy + 320, 340, "Log in", True, 42)
    s.mark(cx + 422, cy + 341, "Signs in (FR-03) and opens the home page for the user's role: My Reports, Today's Tasks, Dashboard or User Management (FR-08). The session expires after 2 hours of inactivity (NFR-02).")
    s.text(cx + 200, cy + 400, "New here?  Create an account ›", 13, 600, ACCENT, "middle")
    rx, ry = 570, 200
    s.rect(rx, ry, 480, 560, PANEL, ACCENT, 10, 2)
    s.text(rx + 30, ry + 46, "Create an account", 22, 700)
    s.text(rx + 30, ry + 70, "For MMU students and staff.", 13, 400, MUTED)
    s.field(rx + 30, ry + 116, 420, "Full name", "Nur Aisyah binti Ahmad")
    error_field(s, rx + 30, ry + 182, 420, "MMU email", "aisyah@gmail.com", "Use your @mmu.edu.my or @student.mmu.edu.my email.")
    s.mark(rx + 492, ry + 199, "Only MMU email domains are accepted; any other email is rejected with a message and nothing is saved (FR-01).")
    s.field(rx + 30, ry + 268, 420, "Phone", "012-345 6789")
    s.field(rx + 30, ry + 334, 200, "Password", "**********")
    s.field(rx + 250, ry + 334, 200, "Confirm password", "**********")
    s.button(rx + 30, ry + 396, 420, "Create account", True, 42)
    s.rect(rx + 30, ry + 458, 420, 60, "#eff6ff", NOTE, 6)
    s.text(rx + 46, ry + 482, "We emailed a verification link to your MMU address.", 12, 600, NOTE)
    s.text(rx + 46, ry + 502, "Your account starts working once you open it.", 12, 400, NOTE)
    s.mark(rx + 492, ry + 488, "The account stays Pending until the verification link is opened (FR-02). Workers and officers do not register here; the admin creates their accounts (Wireframe 10).")
    s.notes_panel(1120, 130, 350)
    s.save("wf9-login-register-laptop.svg")


def wf9_iphone():
    s = Svg(1320, 1000, "Wireframe 9: Log In, Register and Forgot Password (iPhone)", "UC-01, UC-02 · All users · iPhone (390 × 844) · Owner: Adam")
    x, y = s.phone(40, 110, "EcoBin MMU", bell=False, menu=False)
    x += 16; y += 24
    s.text(x, y + 20, "Log in", 22, 700)
    s.text(x, y + 44, "Use your MMU email and password.", 13, 400, MUTED)
    y += 64
    s.rect(x, y, 328, 52, "#fef2f2", HIGH, 6)
    s.text(x + 12, y + 21, "Wrong email or password. 2 tries left", 12, 600, HIGH)
    s.text(x + 12, y + 40, "before a 15-minute lock.", 12, 400, HIGH)
    s.mark(x + 340, y + 26, "After 5 failed attempts in a row the account is locked for 15 minutes; the message counts down the tries left (FR-04).")
    y += 96
    s.field(x, y, 328, "MMU email", "ali@student.mmu.edu.my")
    y += 66
    s.field(x, y, 328, "Password", "**********")
    y += 56
    s.text(x + 328, y, "Forgot password?", 12, 600, NOTE, "end")
    s.mark(x + 340, y - 4, "Opens Forgot Password: the user enters their email and gets a reset link that is valid for 30 minutes (FR-05).")
    y += 22
    s.button(x, y, 328, "Log in", True, 44)
    s.mark(x + 340, y + 22, "Signs in (FR-03) and opens the home page for the user's role: My Reports, Today's Tasks, Dashboard or User Management (FR-08). The session expires after 2 hours of inactivity (NFR-02).")
    y += 78
    s.text(x + 164, y, "New here?  Create an account ›", 13, 600, ACCENT, "middle")

    x, y = s.phone(490, 110, "Create account", bell=False, menu=False)
    x += 16; y += 24
    s.text(x, y + 10, "For MMU students and staff.", 13, 400, MUTED)
    y += 50
    s.field(x, y, 328, "Full name", "Nur Aisyah binti Ahmad")
    y += 66
    error_field(s, x, y, 328, "MMU email", "aisyah@gmail.com", "Use your @mmu.edu.my or @student.mmu.edu.my email.")
    s.mark(x + 340, y + 17, "Only MMU email domains are accepted; any other email is rejected with a message and nothing is saved (FR-01).")
    y += 84
    s.field(x, y, 328, "Phone", "012-345 6789")
    y += 66
    s.field(x, y, 328, "Password", "**********")
    y += 66
    s.field(x, y, 328, "Confirm password", "**********")
    y += 56
    s.button(x, y, 328, "Create account", True, 44)
    y += 60
    s.rect(x, y, 328, 60, "#eff6ff", NOTE, 6)
    s.text(x + 12, y + 24, "We emailed a verification link to", 12, 600, NOTE)
    s.text(x + 12, y + 44, "your MMU address.", 12, 400, NOTE)
    s.mark(x + 340, y + 30, "The account stays Pending until the verification link is opened (FR-02). Workers and officers do not register here; the admin creates their accounts (Wireframe 10).")
    s.notes_panel(930, 140, 370)
    s.save("wf9-login-register-iphone.svg")


# ---------------------------------------------------------------- WF10 User Management (Adam)
USERS = [("Siti Rahman", "siti@mmu.edu.my", "Officer", True), ("Ali Hassan", "ali@mmu.edu.my", "Worker", True),
         ("Mei Ling", "meiling@mmu.edu.my", "Worker", True), ("Kumar Raj", "kumar@mmu.edu.my", "Worker", False),
         ("Dev Patel", "dev@student.mmu.edu.my", "Student/Staff", True)]


def wf10_laptop():
    s = Svg(1500, 820, "Wireframe 10: User Management (Laptop)", "UC-04 · Administrator · laptop browser · Owner: Adam")
    x, y = s.browser(30, 100, 1060, 690, "Users", ADMIN_NAV, "Admin")
    s.mark(30 + 170 + sum(8 * len(i) + 30 for i in ADMIN_NAV[:0]) + 50, 160, "Only the administrator sees the Users menu; every other role gets 'not allowed' on this page and its API (FR-08).")
    x += 24; y += 30
    s.text(x, y + 10, "User management", 18, 700)
    s.field(x + 230, y - 8, 190, "", "Search name or email")
    s.field(x + 430, y - 8, 130, "", "All roles", True)
    s.field(x + 570, y - 8, 130, "", "All statuses", True)
    s.mark(x + 722, y + 9, "Search by name or email, and filter by role and status.")
    y += 44
    cols = [("Name", 140), ("Email", 200), ("Role", 140), ("Status", 110), ("", 100)]
    rows = []
    for name, email, role, active in USERS:
        rows.append([name, email, role + "  ▾", ("pill", "ACTIVE" if active else "INACTIVE", ACCENT if active else MUTED),
                     ("btn", "Deactivate" if active else "Activate", False)])
    s.table(x, y, cols, rows, row_h=42, highlight=1)
    s.mark(x + 702, y + 84, "The admin can change any user's role from the list (FR-07). A role change takes effect at the user's next request, because the role is checked in the database every time.")
    s.mark(x + 702, y + 190, "Accounts are deactivated, never deleted, so their reports, tasks and status history stay (NFR-09). A deactivated user cannot log in.")
    y += 42 * 6 + 20
    s.text(x, y, "5 of 128 users · page 1 of 26", 12, 400, MUTED)
    px, py = x + 750, y - 320
    s.rect(px, py, 260, 462, PANEL, ACCENT, 8, 2)
    s.text(px + 18, py + 32, "Create staff account", 15, 700)
    s.field(px + 18, py + 76, 224, "Full name", "Faizal Omar")
    s.field(px + 18, py + 142, 224, "MMU email", "faizal@mmu.edu.my")
    s.field(px + 18, py + 208, 224, "Phone", "012-345 6789")
    s.field(px + 18, py + 274, 224, "Role", "Collection Worker", True)
    s.field(px + 18, py + 340, 224, "Temporary password", "**********")
    s.button(px + 18, py + 394, 224, "Create account", True)
    s.text(px + 18, py + 448, "Students and staff register themselves.", 11, 400, MUTED)
    s.mark(px + 238, py + 32, "The admin creates worker and officer accounts (FR-07). The admin sets a temporary password and gives it to the new user, who changes it in Profile (UC-03).")
    s.notes_panel(1120, 130, 350)
    s.save("wf10-user-management-laptop.svg")


def wf10_iphone():
    s = Svg(1320, 1000, "Wireframe 10: User Management (iPhone)", "UC-04 · Administrator · iPhone (390 × 844) · Owner: Adam")
    x, y = s.phone(40, 110, "Users")
    x += 16; y += 16
    s.field(x, y, 248, "", "Search name or email")
    s.button(x + 258, y, 70, "+ New", True)
    s.mark(x + 340, y + 17, "Search by name or email. '+ New' creates a worker or officer account (FR-07); students and staff register themselves.")
    y += 50
    cx = x
    for i, chip in enumerate(("All", "Workers", "Officers", "Students")):
        w = 8 * len(chip) + 26
        s.rect(cx, y, w, 28, "#ecfdf5" if i == 0 else PANEL, ACCENT if i == 0 else LINE, 14)
        s.text(cx + w / 2, y + 19, chip, 12, 700 if i == 0 else 400, ACCENT if i == 0 else INK, "middle")
        cx += w + 8
    s.mark(x + 340, y + 14, "Filter by role.")
    y += 44
    for i, (name, email, role, active) in enumerate(USERS):
        s.rect(x, y, 328, 66, PANEL, ACCENT if i == 1 else LINE, 8, 2 if i == 1 else 1)
        s.text(x + 14, y + 26, name, 14, 700, INK if active else MUTED)
        s.text(x + 14, y + 47, f"{email} · {role}", 12, 400, MUTED)
        st = "ACTIVE" if active else "INACTIVE"
        s.pill(x + 314 - (8 * len(st) + 16), y + 28, st, ACCENT if active else MUTED)
        if i == 3:
            s.mark(x + 340, y + 33, "Inactive accounts stay in the list, greyed out. They cannot log in, but their history is kept (NFR-09).")
        y += 76

    x, y = s.phone(490, 110, "Edit user", bell=False)
    x += 16; y += 30
    s.field(x, y, 328, "Full name", "Ali Hassan")
    y += 66
    s.rect(x, y, 328, 34, FILL, LINE, 4)
    s.text(x, y - 8, "MMU email", 12, 600, MUTED); s.text(x + 10, y + 22, "ali@mmu.edu.my", 13, 400, MUTED)
    s.mark(x + 340, y + 17, "The email is the login name, so it is shown but cannot be edited here.")
    y += 66
    s.field(x, y, 328, "Role", "Collection Worker", True)
    s.mark(x + 340, y + 17, "Change the role (FR-07). It takes effect at the user's next request, because the role is checked in the database every time.")
    y += 60
    s.text(x, y + 16, "Account active", 13, 600)
    toggle(s, x + 284, y)
    s.mark(x + 340, y + 12, "Turning this off deactivates the account instead of deleting it (FR-07, NFR-09).")
    y += 50
    s.text(x, y, "Last login: 18/12/2026 07:42", 12, 400, MUTED)
    y += 30
    s.button(x, y, 328, "Save changes", True, 44)
    y += 56
    s.button(x, y, 328, "Cancel", False, 40)
    s.text(x + 164, y + 86, "Only the administrator can open this page (FR-08).", 11, 400, MUTED, "middle")
    s.mark(x + 340, y + 82, "Every other role gets 'not allowed' on this page and its API (FR-08).")
    s.notes_panel(930, 140, 370)
    s.save("wf10-user-management-iphone.svg")


# ---------------------------------------------------------------- WF11 Campus Map (Adam)
BINS_L1 = [("B-021", "Paper", "FULL", MED), ("B-022", "Plastic", "HALF", ACCENT), ("B-023", "General", "OVERFLOWING", HIGH)]


def wf11_laptop():
    s = Svg(1500, 820, "Wireframe 11: Campus Map (Laptop)", "UC-18, OPT-02 · All users · laptop browser · Owner: Adam")
    x, y = s.browser(30, 100, 1060, 690, "Map", STUDENT_NAV, "Dev (Student)")
    x += 24; y += 30
    s.text(x, y + 10, "Campus map", 18, 700)
    s.field(x + 180, y - 8, 170, "", "All waste types", True)
    s.mark(x + 362, y + 9, "Filter the map to points that accept one waste type.")
    map_legend(s, x + 390, y + 14)
    s.mark(x + 730, y + 9, "Each pin shows the worst bin at that point: green when all bins are Empty or Half, amber when one is Full, red when one is Overflowing or Damaged (OPT-02).")
    y += 40
    sx, sy = campus_map(s, x, y, 640, 486)
    s.mark(sx + 34, sy - 22, "Clicking a pin opens that point on the right. The pins use each point's map coordinates (FR-09).")
    s.text(x, y + 512, "Can't use the map?  Show as a list ›", 12, 600, NOTE)
    s.mark(x + 262, y + 508, "Opens the Recycling Points list with the same information, for small screens and screen readers (FR-12, NFR-08).")
    px, py = x + 660, y
    s.rect(px, py, 350, 486, PANEL, ACCENT, 8, 2)
    s.text(px + 18, py + 32, "Library Level 1", 16, 700)
    s.text(px + 18, py + 54, "Library · Level 1, near the lifts", 12, 400, MUTED)
    s.text(px + 18, py + 92, "Bins", 13, 700)
    for i, (bid, wt, st, col) in enumerate(BINS_L1):
        by = py + 118 + i * 38
        s.text(px + 18, by, f"{bid} · {wt}", 13)
        s.pill(px + 332 - (8 * len(st) + 16), by, st, col)
    s.text(px + 18, py + 252, "Today's collection", 13, 700)
    collection_steps(s, px + 50, py + 286, 250, current=1)
    s.text(px + 18, py + 342, "Paper and General · 11:00 · worker Mei Ling", 12, 400, MUTED)
    s.mark(px + 362, py + 286, "Today's collection status for the point, taken from its collection tasks: Scheduled, In Progress or Collected (OPT-02).")
    s.button(px + 18, py + 370, 314, "Follow this point", True, 40)
    s.mark(px + 362, py + 390, "Following sends a notification when the point is collected today (OPT-02, FR-29).")
    s.button(px + 18, py + 420, 314, "Report a problem here", False, 40)
    s.text(px + 175, py + 476, "Opens Report a Problem with this point filled in.", 11, 400, MUTED, "middle")
    s.notes_panel(1120, 130, 350)
    s.save("wf11-campus-map-laptop.svg")


def wf11_iphone():
    s = Svg(900, 1000, "Wireframe 11: Campus Map (iPhone)", "UC-18, OPT-02 · All users · iPhone (390 × 844) · Owner: Adam")
    x, y = s.phone(40, 110, "Campus Map")
    x += 16; y += 12
    s.field(x, y, 200, "", "All waste types", True)
    s.text(x + 328, y + 22, "List view ›", 12, 600, NOTE, "end")
    s.mark(x + 340, y + 17, "Filter by waste type. 'List view' shows the same points as a list, for small screens and screen readers (FR-12, NFR-08).")
    y += 44
    campus_map(s, x - 16, y, 360, 280, 0.8, labels=False)
    map_legend(s, x, y + 302)
    s.mark(x + 340, y + 140, "Pin colour shows the worst bin at the point: green OK, amber Full, red Overflowing or Damaged (OPT-02). Tapping a pin opens the sheet below.")
    y += 318
    s.rect(x - 16, y, 360, 320, PANEL, LINE, 18)
    s.rect(x + 144, y + 8, 40, 4, LINE, "none", 2)
    s.text(x, y + 38, "Library Level 1", 16, 700)
    s.text(x, y + 58, "Library · Level 1, near the lifts", 12, 400, MUTED)
    for i, (bid, wt, st, col) in enumerate(BINS_L1):
        by = y + 90 + i * 30
        s.text(x, by, f"{bid} · {wt}", 13)
        s.pill(x + 328 - (8 * len(st) + 16), by, st, col)
    s.mark(x + 340, y + 120, "Each bin with its fill status, as last recorded by a worker (FR-10, FR-24).")
    collection_steps(s, x + 40, y + 196, 248, current=1)
    s.mark(x + 340, y + 196, "Today's collection status for the point: Scheduled, In Progress or Collected (OPT-02).")
    s.button(x, y + 240, 160, "Follow", True, 40)
    s.button(x + 168, y + 240, 160, "Report problem", False, 40)
    s.mark(x + 340, y + 260, "Follow sends a notification when the point is collected today (FR-29). 'Report problem' opens the report form with this point filled in.")
    s.notes_panel(500, 140, 370)
    s.save("wf11-campus-map-iphone.svg")


# ---------------------------------------------------------------- WF12 Points and Bins (Tian Yang)
POINTS = [("FCI Building Lobby", "FCI", "3", True), ("Library Level 1", "Library", "3", True), ("Cafeteria", "Cafeteria", "2", True),
          ("Hostel Block A", "Hostel A", "2", True), ("Old Admin Block", "Admin", "0", False)]


def wf12_laptop():
    s = Svg(1500, 820, "Wireframe 12: Recycling Points and Bins (Laptop)", "UC-05, UC-06 · Sustainability Officer · laptop browser · Owner: Tian Yang")
    x, y = s.browser(30, 100, 1060, 690, "Points & Bins")
    x += 24; y += 30
    s.text(x, y + 10, "Recycling points", 18, 700)
    s.button(x + 290, y - 8, 140, "+ Add point", True)
    s.mark(x + 442, y + 9, "Add a new recycling point; the form on the right opens empty.")
    y += 44
    cols = [("Point", 170), ("Building", 100), ("Bins", 60), ("Status", 110)]
    s.table(x, y, cols, [[n, b, c, ("pill", "ACTIVE" if a else "INACTIVE", ACCENT if a else MUTED)] for n, b, c, a in POINTS],
            row_h=40, highlight=1)
    s.mark(x + 452, y + 220, "Points are deactivated, not deleted. Inactive points are hidden from students and from new schedules, but their history stays (FR-09).")
    px, py = x + 480, y - 44
    s.rect(px, py, 530, 480, PANEL, ACCENT, 8, 2)
    s.text(px + 18, py + 32, "Library Level 1", 16, 700)
    s.field(px + 18, py + 76, 240, "Name *", "Library Level 1")
    s.field(px + 272, py + 76, 240, "Building *", "Library", True)
    s.field(px + 18, py + 142, 240, "Floor / area", "Level 1, near the lifts")
    s.field(px + 272, py + 142, 150, "Map coordinates *", "2.9276, 101.6413")
    s.button(px + 430, py + 142, 82, "Pick on map")
    s.mark(px + 542, py + 110, "Name, building, floor or area, and map coordinates (FR-09). The coordinates place the point on the Campus Map (OPT-02) and in the suggested route order (OPT-04).")
    s.text(px + 18, py + 214, "Bins at this point", 14, 700)
    s.button(px + 412, py + 196, 100, "+ Add bin")
    cols = [("Bin", 55), ("Waste type", 75), ("Capacity", 62), ("Fill status", 118), ("QR code", 70), ("Actions", 114)]
    s.table(px + 18, py + 230, cols, [
        ["B-021", "Paper", "120 L", ("pill", "FULL", MED), ("btn", "Print QR", False), ""],
        ["B-022", "Plastic", "120 L", ("pill", "HALF", ACCENT), ("btn", "Print QR", False), ""],
        ["B-023", "General", "240 L", ("pill", "OVERFLOWING", HIGH), ("btn", "Print QR", False), ""],
    ], row_h=40)
    for i in range(3):
        ry = py + 230 + 40 * (i + 1)
        s.button(px + 399, ry + 7, 36, "Edit", False, 26)
        s.button(px + 439, ry + 7, 72, "Deactivate", False, 26)
    s.mark(px + 542, py + 290, "Each bin has a waste type, capacity in litres and fill status (FR-10). Workers update the fill status when they record a collection (FR-24).")
    s.mark(px + 542, py + 350, "Each bin has its own QR code to print and stick on the bin. Scanning it opens Report a Problem with this bin filled in (FR-11).")
    s.mark(px + 542, py + 392, "Edit changes a bin's capacity or fill status. Deactivate retires a removed bin without deleting it (UC-06 A1, A2).")
    s.button(px + 18, py + 420, 150, "Deactivate point")
    s.button(px + 362, py + 420, 150, "Save", True)
    s.mark(px + 542, py + 437, "Save checks the required fields and the coordinates. Deactivating a point with unfinished tasks asks the officer to confirm first.")
    s.notes_panel(1120, 130, 350)
    s.save("wf12-points-and-bins-laptop.svg")


def wf12_iphone():
    s = Svg(1320, 1000, "Wireframe 12: Recycling Points and Bins (iPhone)", "UC-05, UC-06 · Sustainability Officer · iPhone (390 × 844) · Owner: Tian Yang")
    x, y = s.phone(40, 110, "Points & Bins")
    x += 16; y += 16
    s.field(x, y, 218, "", "Search points")
    s.button(x + 228, y, 100, "+ Add", True)
    s.mark(x + 340, y + 17, "Search, or add a new recycling point.")
    y += 52
    for i, (name, bld, n, active) in enumerate(POINTS):
        s.rect(x, y, 328, 66, PANEL, ACCENT if i == 1 else LINE, 8, 2 if i == 1 else 1)
        s.text(x + 14, y + 26, name, 14, 700, INK if active else MUTED)
        s.text(x + 14, y + 47, f"{bld} · {n} bins", 12, 400, MUTED)
        st = "ACTIVE" if active else "INACTIVE"
        s.pill(x + 314 - (8 * len(st) + 16), y + 28, st, ACCENT if active else MUTED)
        if i == 4:
            s.mark(x + 340, y + 33, "Points are deactivated, not deleted; inactive points are hidden from students and new schedules (FR-09).")
        y += 76

    x, y = s.phone(490, 110, "Library Level 1", bell=False)
    x += 16; y += 28
    s.field(x, y, 328, "Name *", "Library Level 1")
    y += 64
    s.field(x, y, 160, "Building *", "Library", True)
    s.field(x + 168, y, 160, "Floor / area", "Level 1")
    y += 64
    s.field(x, y, 220, "Map coordinates *", "2.9276, 101.6413")
    s.button(x + 228, y, 100, "Pick on map")
    s.mark(x + 340, y - 30, "Name, building, floor or area, and map coordinates (FR-09), used by the Campus Map (OPT-02) and route order (OPT-04).")
    y += 56
    s.text(x, y, "Bins at this point", 14, 700)
    s.text(x + 328, y, "+ Add bin", 13, 600, ACCENT, "end")
    y += 14
    for i, (bid, wt, st, col) in enumerate(BINS_L1):
        s.rect(x, y, 328, 90, PANEL, LINE, 8)
        s.text(x + 14, y + 25, f"{bid} · {wt}", 14, 700)
        s.text(x + 14, y + 46, "120 L" if i < 2 else "240 L", 12, 400, MUTED)
        s.pill(x + 176 - (8 * len(st) + 16) + 60, y + 36, st, col)
        s.button(x + 244, y + 15, 72, "QR", False, 32)
        s.button(x + 14, y + 56, 72, "Edit", False, 28)
        s.button(x + 94, y + 56, 100, "Deactivate", False, 28)
        if i == 0:
            s.mark(x + 340, y + 31, "Each bin has a waste type, capacity and fill status (FR-10); workers update the fill status on collection (FR-24).")
        if i == 1:
            s.mark(x + 340, y + 31, "QR opens the bin's printable QR code. Scanning it opens Report a Problem with this bin filled in (FR-11).")
        if i == 2:
            s.mark(x + 340, y + 68, "Edit changes capacity or fill status; Deactivate retires a removed bin without deleting it (UC-06 A1, A2).")
        y += 98
    y += 6
    s.button(x, y, 160, "Deactivate point")
    s.button(x + 168, y, 160, "Save", True)
    s.notes_panel(930, 140, 370)
    s.save("wf12-points-and-bins-iphone.svg")


# ---------------------------------------------------------------- WF13 Notifications (Adam)
OFFICER_NOTES = [
    (True, HIGH, "High priority report #1042 has had no action for 4 hours", "FCI Building Lobby · Overflow", "2:15 pm"),
    (True, NOTE, "Task T-311 completed by Mei Ling", "Report #1042 set to Resolved automatically", "1:40 pm"),
    (False, NOTE, "New report #1043 submitted", "Cafeteria · Contamination", "11:05 am"),
    (False, NOTE, "6 collection tasks generated for today", "From 4 active schedules", "6:00 am"),
    (False, NOTE, "Task T-298 marked Missed by Kumar Raj", "Reason: bin room locked", "Yesterday"),
]
STUDENT_NOTES = [
    (True, NOTE, "Your report #R-1031 is now Assigned", "Library Level 1 · collection at 11:00", "10:20 am"),
    (True, ACCENT, "Library Level 1 was collected", "A point you follow", "11:32 am"),
    (False, ACCENT, "Report #R-1019 resolved · +10 points", "Cafeteria · Contamination", "Mon"),
    (False, NOTE, "Report #R-1007 closed as duplicate", "Same problem as #R-1002", "Last week"),
]


def wf13_laptop():
    s = Svg(1500, 820, "Wireframe 13: Notifications (Laptop)", "UC-16 · All users (officer shown) · laptop browser · Owner: Adam")
    x, y = s.browser(30, 100, 1060, 690, "")
    s.circle(30 + 1060 - 103, 146, 8, HIGH); s.text(30 + 1060 - 103, 150, "2", 10, 700, "#fff", "middle")
    s.mark(30 + 1060 - 150, 192, "The bell shows the number of unread notifications on every page. New ones appear within 1 minute of the event (NFR-06).")
    x += 24; y += 30
    s.text(x, y + 10, "Notifications", 18, 700)
    s.rect(x + 200, y - 8, 180, 34, FILL, LINE, 17); s.rect(x + 202, y - 6, 88, 30, PANEL, LINE, 15)
    s.text(x + 246, y + 14, "All", 12, 700, INK, "middle"); s.text(x + 334, y + 14, "Unread (2)", 12, 400, MUTED, "middle")
    s.button(x + 820, y - 8, 190, "Mark all as read")
    s.mark(x + 1022, y + 9, "Show all or only unread, and mark them as read one by one or all at once (FR-30).")
    y += 44
    for i, (unread, col, title, sub, t) in enumerate(OFFICER_NOTES):
        s.rect(x, y, 1010, 72, "#f0f7ff" if unread else PANEL, LINE, 8)
        s.rect(x, y, 5, 72, col if unread else LINE, "none", 2)
        if unread:
            s.circle(x + 26, y + 36, 6, NOTE)
        s.text(x + 46, y + 30, title, 14, 700 if unread else 400, HIGH if col == HIGH else INK)
        s.text(x + 46, y + 52, sub, 12, 400, MUTED)
        s.text(x + 990, y + 30, t, 12, 400, MUTED, "end")
        s.text(x + 990, y + 54, "Open ›", 12, 600, NOTE, "end")
        if i == 0:
            s.mark(x + 1022, y + 36, "Officers are warned when a High priority report has had no action for 4 working hours (FR-31). These are shown in red.")
        if i == 1:
            s.mark(x + 1022, y + 36, "Unread items have a blue dot and bold text. 'Open' goes to the report or task and marks the notification as read.")
        y += 82
    s.text(x, y + 12, "Emails for these events can be switched on or off in Profile.", 12, 400, MUTED)
    s.mark(x + 380, y + 8, "Each notification is also emailed where the user has switched email on (FR-29).")
    s.notes_panel(1120, 130, 350)
    s.save("wf13-notifications-laptop.svg")


def wf13_iphone():
    s = Svg(900, 1000, "Wireframe 13: Notifications (iPhone)", "UC-16 · All users (student shown) · iPhone (390 × 844) · Owner: Adam")
    x, y = s.phone(40, 110, "Notifications")
    s.mark(40 + 390 + 22, 110 + 80, "The bell badge shows the number of unread notifications. New ones appear within 1 minute of the event (NFR-06).")
    x += 16; y += 16
    s.rect(x, y, 200, 34, FILL, LINE, 17); s.rect(x + 2, y + 2, 98, 30, PANEL, LINE, 15)
    s.text(x + 51, y + 22, "All", 12, 700, INK, "middle"); s.text(x + 150, y + 22, "Unread (2)", 12, 400, MUTED, "middle")
    s.text(x + 328, y + 22, "Mark all read", 12, 600, NOTE, "end")
    s.mark(x + 340, y + 17, "Show all or only unread, and mark them as read (FR-30).")
    y += 52
    for i, (unread, col, title, sub, t) in enumerate(STUDENT_NOTES):
        lines = wrap(title, 34)
        h = 44 + 18 * len(lines)
        s.rect(x, y, 328, h, "#f0f7ff" if unread else PANEL, LINE, 8)
        if unread:
            s.circle(x + 16, y + 26, 5, NOTE)
        tx = x + 30
        for j, ln in enumerate(lines):
            s.text(tx, y + 30 + 18 * j, ln, 13, 700 if unread else 400)
        s.text(tx, y + h - 14, f"{sub} · {t}", 11, 400, MUTED)
        if i == 0:
            s.mark(x + 340, y + 42, "The reporter is told every time their report changes status (FR-29). Tapping opens the report and marks it as read.")
        if i == 1:
            s.mark(x + 340, y + 42, "Points the user follows on the Campus Map send a notice when they are collected (OPT-02).")
        if i == 2:
            s.mark(x + 340, y + 42, "Read items are shown in normal text without the blue dot.")
        y += h + 10
    s.text(x + 164, y + 16, "Email for these can be switched on in Profile.", 11, 400, MUTED, "middle")
    s.mark(x + 340, y + 12, "Each notification is also emailed where the user has switched email on (FR-29).")
    s.notes_panel(500, 140, 370)
    s.save("wf13-notifications-iphone.svg")


# ---------------------------------------------------------------- WF14 System Usage (Adam)
USAGE_ROLES = (("Student/Staff", "112", "104", "8"), ("Collection Worker", "10", "9", "1"),
               ("Sustainability Officer", "4", "4", "0"), ("Administrator", "2", "2", "0"))
USAGE_FIGURES = (("New registrations", "18"), ("Users who logged in", "76"), ("Reports submitted", "41"), ("Tasks completed", "96"))


def wf14_laptop():
    s = Svg(1500, 820, "Wireframe 14: System Usage (Laptop)", "UC-17 · Administrator · laptop browser · Owner: Adam")
    x, y = s.browser(30, 100, 1060, 690, "System Usage", ADMIN_NAV, "Admin")
    x += 24; y += 30
    s.text(x, y + 10, "System usage", 18, 700)
    s.field(x + 720, y - 8, 130, "", "01/01/2027", True); s.text(x + 862, y + 14, "–", 14, 400, MUTED)
    s.field(x + 878, y - 8, 130, "", "31/01/2027", True)
    s.mark(x + 706, y + 9, "Date range applies to the four activity figures (FR-32).")
    y += 46
    for i, (label, val) in enumerate(USAGE_FIGURES):
        s.rect(x + i * 255, y, 245, 90, PANEL, LINE, 6)
        s.text(x + i * 255 + 18, y + 32, label, 12, 600, MUTED); s.text(x + i * 255 + 18, y + 70, val, 26, 700)
    s.mark(x + 1022, y + 45, "Counts of activity in the range. Logins come from the login records; each user counts once.")
    y += 120
    s.text(x, y + 8, "Accounts by role and status (128 users)", 14, 700)
    s.table(x, y + 22, [("Role", 400), ("Total", 200), ("Active", 200), ("Inactive or pending", 210)],
            [list(r) for r in USAGE_ROLES], row_h=42)
    s.mark(x + 1022, y + 86, "Clicking a count opens User Management filtered to those accounts (UC-04).")
    s.text(x, y + 260, "Only the administrator can open this page (FR-08).", 12, 400, MUTED)
    s.notes_panel(1120, 130, 350)
    s.save("wf14-system-usage-laptop.svg")


def wf14_iphone():
    s = Svg(900, 1000, "Wireframe 14: System Usage (iPhone)", "UC-17 · Administrator · iPhone (390 × 844) · Owner: Adam")
    x, y = s.phone(40, 110, "System Usage", bell=True)
    x += 16; y += 30
    s.field(x, y, 154, "From", "01/01/2027", True); s.field(x + 174, y, 154, "To", "31/01/2027", True)
    s.mark(x + 340, y + 17, "Date range applies to the four activity figures (FR-32).")
    y += 52
    for i, (label, val) in enumerate(USAGE_FIGURES):
        bx, by = x + (i % 2) * 168, y + (i // 2) * 88
        s.rect(bx, by, 160, 78, PANEL, LINE, 6)
        s.text(bx + 12, by + 26, label, 11, 600, MUTED); s.text(bx + 12, by + 60, val, 22, 700)
    s.mark(x + 340, y + 39, "Counts of activity in the range. Logins come from the login records; each user counts once.")
    y += 196
    s.text(x, y, "Accounts by role (128 users)", 13, 700)
    y += 14
    for i, (role, total, active, other) in enumerate(USAGE_ROLES):
        s.rect(x, y, 328, 58, PANEL, LINE, 8)
        s.text(x + 14, y + 25, role, 13, 700)
        s.text(x + 14, y + 45, f"{active} active · {other} inactive or pending", 11, 400, MUTED)
        s.text(x + 314, y + 35, total, 18, 700, INK, "end")
        if i == 0:
            s.mark(x + 340, y + 29, "Tapping a role opens User Management filtered to it (UC-04).")
        y += 66
    s.notes_panel(500, 140, 370)
    s.save("wf14-system-usage-iphone.svg")


# ---------------------------------------------------------------- WF15 My Profile (Adam)
def profile_form(s, x, y, w, mx):
    s.field(x, y, w, "Full name", "Nur Aisyah binti Ahmad")
    s.field(x, y + 64, w, "Phone", "012-345 6789")
    s.mark(mx, y + 17, "Users can edit their own name and phone number (FR-06). A badly formatted value is highlighted and not saved (E2).")
    s.field(x, y + 128, w, "MMU email (read-only)", "aisyah@student.mmu.edu.my")
    s.field(x, y + 192, w, "Role (read-only)", "Student/Staff")
    s.mark(mx, y + 177, "Email and role are read-only. Only the administrator can change a role (FR-07).")
    s.check(x, y + 256, "Send notifications to my email", True)
    s.mark(mx, y + 250, "Turns email notifications on or off (FR-06, FR-29). In-app notifications are always shown.")
    s.button(x, y + 272, w, "Save changes", True, 40)


def password_form(s, x, y, w, mx):
    s.text(x, y, "Change password", 14, 700)
    s.field(x, y + 36, w, "Current password", "**********")
    s.field(x, y + 100, w, "New password", "**********")
    s.field(x, y + 164, w, "Confirm new password", "**********")
    s.button(x, y + 212, w, "Change password", False, 40)
    s.mark(mx, y + 232, "The current password is checked first, and the new one needs at least 8 characters (UC-03 A1, E1).")
    s.button(x, y + 272, w, "Log out", False, 40)
    s.mark(mx, y + 292, "Log out ends the session and returns to the login page (FR-03).")


def wf15_laptop():
    s = Svg(1500, 820, "Wireframe 15: My Profile (Laptop)", "UC-03 · All users · laptop browser (student shown) · Owner: Adam")
    x, y = s.browser(30, 100, 1060, 690, "Profile", STUDENT_NAV, "Dev (Student)")
    x += 24; y += 30
    s.text(x, y + 10, "My profile", 18, 700)
    profile_form(s, x, y + 60, 420, x + 440)
    password_form(s, x + 520, y + 48, 420, x + 960)
    s.notes_panel(1120, 130, 350)
    s.save("wf15-profile-laptop.svg")


def wf15_iphone():
    s = Svg(1320, 1000, "Wireframe 15: My Profile (iPhone)", "UC-03 · All users · iPhone (390 × 844) · Owner: Adam")
    x, y = s.phone(40, 110, "My Profile")
    profile_form(s, x + 16, y + 40, 328, x + 356)
    x, y = s.phone(490, 110, "My Profile", bell=False)
    password_form(s, x + 16, y + 34, 328, x + 356)
    s.notes_panel(930, 140, 370)
    s.save("wf15-profile-iphone.svg")


os.makedirs(OUT, exist_ok=True)
for fn in (wf1_laptop, wf1_iphone, wf2_laptop, wf2_iphone, wf3_laptop, wf3_iphone, wf4_laptop, wf4_iphone,
           wf5_laptop, wf5_iphone, wf6_laptop, wf6_iphone, wf7_laptop, wf7_iphone, wf8_laptop, wf8_iphone,
           wf9_laptop, wf9_iphone, wf10_laptop, wf10_iphone, wf11_laptop, wf11_iphone,
           wf12_laptop, wf12_iphone, wf13_laptop, wf13_iphone, wf14_laptop, wf14_iphone, wf15_laptop, wf15_iphone):
    fn()
print("written:", sorted(os.listdir(OUT)))
