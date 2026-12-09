"""Generate low-fidelity wireframe SVGs for the EcoBin MMU Part I report.
Usage: python wireframes.py <output_dir>
SVGs can be dragged into Figma, where they become editable layers."""
import os, sys
from xml.sax.saxutils import escape

OUT = sys.argv[1]
FONT = "Inter, Segoe UI, Arial, sans-serif"
INK, MUTED, LINE, FILL, PANEL = "#1f2937", "#6b7280", "#9ca3af", "#f3f4f6", "#ffffff"
ACCENT, NOTE, HIGH, MED = "#15803d", "#2563eb", "#dc2626", "#d97706"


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
    def phone(self, x, y, title, bell=True):
        w, h = 360, 700
        self.rect(x - 10, y - 10, w + 20, h + 20, "#e5e7eb", "#d1d5db", 28)
        self.rect(x, y, w, h, PANEL, LINE, 18)
        self.rect(x, y, w, 52, FILL, LINE, 18)
        self.rect(x, y + 30, w, 22, FILL, "none")
        self.line(x, y + 52, x + w, y + 52)
        self.text(x + 16, y + 32, "☰", 18, 400)
        self.text(x + 44, y + 32, title, 15, 700)
        if bell:
            self.text(x + w - 40, y + 32, "🔔", 15)
            self.circle(x + w - 22, y + 18, 8, HIGH)
            self.text(x + w - 22, y + 22, "2", 10, 700, "#fff", "middle")
        return x, y + 52

    def browser(self, x, y, w, h, active):
        self.rect(x, y, w, h, PANEL, LINE, 8)
        self.rect(x, y, w, 30, "#e5e7eb", LINE, 8)
        for i, c in enumerate(("#f87171", "#fbbf24", "#34d399")):
            self.circle(x + 18 + i * 16, y + 15, 5, c)
        self.rect(x + 80, y + 7, 360, 16, PANEL, "none", 8)
        self.text(x + 90, y + 19, "ecobin.mmu.edu.my", 11, 400, MUTED)
        self.rect(x, y + 30, w, 48, FILL, LINE)
        self.text(x + 20, y + 60, "♻ EcoBin MMU", 16, 700, ACCENT)
        nx = x + 170
        for item in ("Dashboard", "Reports", "Tasks", "Schedules", "Points & Bins", "Map", "Users"):
            weight, color = (700, INK) if item == active else (400, MUTED)
            self.text(nx, y + 60, item, 13, weight, color)
            if item == active:
                self.line(nx, y + 76, nx + 7.5 * len(item), y + 76, ACCENT, 3)
            nx += 8 * len(item) + 30
        self.text(x + w - 120, y + 60, "🔔  Siti (Officer) ▾", 12, 400, MUTED)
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
def wf1():
    s = Svg(900, 860, "Wireframe 1: Report a Problem", "UC-07 · Student/Staff · mobile (360 px) · Owner: Member 3")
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
    s.notes_panel(470, 140, 400)
    s.save("wf1-report-a-problem.svg")


# ---------------------------------------------------------------- WF2
def wf2():
    s = Svg(1500, 820, "Wireframe 2: Reports Queue and Review", "UC-13 · Sustainability Officer · desktop · Owner: Member 3")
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
    s.text(x + 220, y + 70, "Reporter: Ali (student)", 13); s.text(x + 420, y + 70, "Bin: B-014 Plastic", 13)
    s.text(x + 220, y + 96, "“Bags piled next to the bin, overflowing onto the floor.”", 13, 400, MUTED)
    s.field(x + 220, y + 136, 160, "Priority", "High", True); s.mark(x + 392, y + 153, "Officer sets priority (Low, Medium, High) while the report is Under Review.")
    s.button(x + 20, y + 200, 200, "Create collection task", True); s.button(x + 232, y + 200, 110, "Resolve")
    s.button(x + 354, y + 200, 200, "Mark duplicate of #___"); s.button(x + 566, y + 200, 100, "Reject")
    s.mark(x + 680, y + 217, "Create task (goes to Task Assignment, UC-10), resolve with a note, close as duplicate, or reject with a reason. Reports are never deleted (FR-17).")
    s.text(x + 20, y + 270, "Status history:  Submitted 10:12  →  Under Review 10:20 (Officer Siti)", 12, 400, MUTED)
    s.mark(x + 450, y + 266, "Every status change is shown with who made it and when (NFR-09).")
    s.notes_panel(1120, 130, 350)
    s.save("wf2-reports-queue.svg")


# ---------------------------------------------------------------- WF3
def wf3():
    s = Svg(1280, 860, "Wireframe 3: Today's Tasks and Record Collection", "UC-11, UC-12, OPT-04 · Collection Worker · mobile (360 px) · Owner: Hafiy")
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

    x, y = s.phone(460, 110, "Task T-311", bell=False)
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
    s.notes_panel(880, 140, 370)
    s.save("wf3-todays-tasks.svg")


# ---------------------------------------------------------------- WF4
def wf4():
    s = Svg(1500, 820, "Wireframe 4: Performance Dashboard", "UC-14, UC-15, OPT-03 · Sustainability Officer / Administrator · desktop · Owner: Member 2")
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
    s.save("wf4-dashboard.svg")


# ---------------------------------------------------------------- WF5 (Hafiy)
def wf5():
    s = Svg(1500, 820, "Wireframe 5: Collection Schedules", "UC-09 · Sustainability Officer · desktop · Owner: Hafiy")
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
    s.save("wf5-schedules.svg")


# ---------------------------------------------------------------- WF6 (Hafiy)
def wf6():
    s = Svg(1500, 700, "Wireframe 6: Task Assignment", "UC-10 · Sustainability Officer · desktop · Owner: Hafiy")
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
    s.mark(x + 652, y + 76, "Reassign is allowed only before the task starts; In Progress or Completed tasks are locked (A1, E1). Both workers are notified.")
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
    s.save("wf6-task-assignment.svg")


os.makedirs(OUT, exist_ok=True)
for fn in (wf1, wf2, wf3, wf4, wf5, wf6):
    fn()
print("written:", sorted(os.listdir(OUT)))
