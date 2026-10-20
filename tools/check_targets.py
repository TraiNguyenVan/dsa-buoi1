#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Kiem tra cac "KET QUA CAN DAT" trong DSA_Buoi1.md cho 4 bai lab (C++ + Python).

Script tu bien dich 4 bai C++ vao build/ (dung dung dong bien dich ma tai lieu
yeu cau: g++ -O2 -std=c++17 -Wall -o <out> <src>), chay 8 chuong trinh
(4 C++ + 4 Python), roi kiem tra tung muc tieu co dinh so sanh voi tai lieu.

Ket qua: in mot dong PASS/FAIL cho tung assertion; thoat voi ma loi (khac 0)
neu co bat ky assertion nao FAIL.

Cach dung:
    python3 tools/check_targets.py          (tu thu muc goc hoac bat ky thu muc)
    python3 tools/check_targets.py -v       (in them chi tiet cua cac FAIL)
"""

import os
import re
import subprocess
import sys

# =====================================================================
#  Cau hinh
# =====================================================================
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CPP_DIR = os.path.join(ROOT, "cpp")
PY_DIR = os.path.join(ROOT, "python")
BUILD_DIR = os.path.join(ROOT, "build")

CXX = "g++"
CXXFLAGS = ["-O2", "-std=c++17", "-Wall"]
RUN_TIMEOUT = 1800          # giay cho moi chuong trinh

MSSV = "N25DECE085"

# (mã lab, tên file không đuôi)
LABS = (
    ("1A", "lab1A_do_phuc_tap"),
    ("1B", "lab1B_ve_nha"),
    ("2A", "lab2A_sap_xep_tim_kiem"),
    ("2B", "lab2B_ve_nha"),
)

VERBOSE = "-v" in sys.argv or "--verbose" in sys.argv

# =====================================================================
#  Tiện ích phân tích output
# =====================================================================
NUM_RE = re.compile(r"-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?")
SECTION_RE = re.compile(r"^=====\s*(.*?)\s*=====$")
ROW_KEY_RE = re.compile(r"^\s*(\d+)\b")
MS_NUM_RE = re.compile(r"-?\d+(?:\.\d+)?(?=\s*ms\b)")

# Các dòng "đo" mà hai ngôn ngữ cố tình khác nhau (kích thước khác nhau)
SKIP_LINE_RES = (
    re.compile(r"^\s*N\s*=\s"),                       # 2A: "N = 1 000 000 ..." vs "N = 200 000 ..."
    re.compile(r"^\s*n\s*=\s[\d ]+:\s*[\d.]+\s+nghich the"),   # 2B.5: mảng 1e6 vs 2e5
)

# Số phần tử thực sự là "đếm" cần giữ lại trong mỗi bảng (bỏ cột thời gian)
KEEP_NUMS = {
    "BAI 1.3": 2,      # n, so cap (A)      -> bo A (ms), tiA, B (ms), tiB, C (ms), tiC
    "1B.3": 4,         # n, F(n), calls(rec), calls(memo)  -> bo rec (ms)
    "1B.4": 2,         # n, so bo ba        -> bo 3 cột (ms) va cac uoc luong b ~
}


def nums(line):
    """Danh sách số (float) có trong một dòng."""
    return [float(m.group(0)) for m in NUM_RE.finditer(line)]


def split_sections(text):
    """{tiêu đề section: [các dòng thuộc section]}"""
    secs = {}
    cur = None
    for line in text.splitlines():
        m = SECTION_RE.match(line.strip())
        if m:
            cur = m.group(1)
            secs.setdefault(cur, [])
            continue
        if cur is not None:
            secs[cur].append(line)
    return secs


def section(sections, prefix):
    """Section đầu tiên có tiêu đề bắt đầu bằng prefix (None nếu không có)."""
    for title, lines in sections.items():
        if title.startswith(prefix):
            return lines
    return None


def find_row(lines, first):
    """Dòng trong bảng có số đầu tiên bằng first."""
    if lines is None:
        return None
    for line in lines:
        toks = line.split()
        if toks and re.fullmatch(r"\d+", toks[0]) and int(toks[0]) == first:
            return line
    return None


def is_skip(line):
    return any(rx.match(line) for rx in SKIP_LINE_RES)


def norm_line(line, keep):
    """Chuẩn hoá một dòng: bỏ số đi kèm 'ms', rồi cắt cột thời gian nếu cần."""
    line = MS_NUM_RE.sub(" ", line)
    values = nums(line)
    if keep and ROW_KEY_RE.match(line):
        values = values[:keep]
    return values


def same_nums(a, b):
    if len(a) != len(b):
        return False
    for x, y in zip(a, b):
        if abs(x - y) > max(1e-6, 1e-9 * max(abs(x), abs(y))):
            return False
    return True


def find_line(lines, pattern):
    rx = re.compile(pattern)
    if lines is None:
        return None
    for line in lines:
        if rx.search(line):
            return line
    return None


# =====================================================================
#  Kết quả / báo cáo
# =====================================================================
class Checker(object):
    def __init__(self):
        self.results = []

    def check(self, code, ok, desc, detail=""):
        ok = bool(ok)
        self.results.append((code, ok, desc, detail))
        mark = "PASS" if ok else "FAIL"
        line = "  %-4s %-5s %s" % (mark, code, desc)
        if not ok and detail:
            line += "\n         -> " + detail.replace("\n", "\n         -> ")
        print(line)
        return ok

    def summary(self):
        total = len(self.results)
        passed = sum(1 for r in self.results if r[1])
        failed = total - passed
        print("")
        print("=" * 70)
        print(" TONG KET: %d assertion | PASS: %d | FAIL: %d" % (total, passed, failed))
        if failed:
            print(" Cac assertion FAIL:")
            for code, ok, desc, detail in self.results:
                if not ok:
                    print("   - %-5s %s" % (code, desc))
                    if VERBOSE and detail:
                        print("       " + detail.replace("\n", "\n       "))
        print("=" * 70)
        return failed


# =====================================================================
#  Biên dịch + chạy
# =====================================================================
def build_cpp():
    """Biên dịch 4 bài C++ vào build/. Trả về {lab: (returncode, stderr)}"""
    if not os.path.isdir(BUILD_DIR):
        os.makedirs(BUILD_DIR)
    info = {}
    for lab, base in LABS:
        src = os.path.join(CPP_DIR, base + ".cpp")
        exe = os.path.join(BUILD_DIR, base)
        cmd = [CXX] + CXXFLAGS + ["-o", exe, src]
        proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        info[lab] = (proc.returncode, proc.stderr.decode("utf-8", "replace"))
    return info


def run_all():
    """Chạy 8 chuong trình. Trả về {(lang, lab): dict(rc, out, err)}"""
    res = {}
    for lab, base in LABS:
        exe = os.path.join(BUILD_DIR, base)
        try:
            proc = subprocess.run([exe], stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                  timeout=RUN_TIMEOUT)
            res[("cpp", lab)] = {
                "rc": proc.returncode,
                "out": proc.stdout.decode("utf-8", "replace"),
                "err": proc.stderr.decode("utf-8", "replace"),
            }
        except subprocess.TimeoutExpired:
            res[("cpp", lab)] = {"rc": -9, "out": "", "err": "TIMEOUT"}
        except OSError as exc:
            res[("cpp", lab)] = {"rc": -1, "out": "", "err": str(exc)}
    for lab, base in LABS:
        src = os.path.join(PY_DIR, base + ".py")
        try:
            proc = subprocess.run([sys.executable, src], stdout=subprocess.PIPE,
                                  stderr=subprocess.PIPE, timeout=RUN_TIMEOUT)
            res[("python", lab)] = {
                "rc": proc.returncode,
                "out": proc.stdout.decode("utf-8", "replace"),
                "err": proc.stderr.decode("utf-8", "replace"),
            }
        except subprocess.TimeoutExpired:
            res[("python", lab)] = {"rc": -9, "out": "", "err": "TIMEOUT"}
        except OSError as exc:
            res[("python", lab)] = {"rc": -1, "out": "", "err": str(exc)}
    return res


# =====================================================================
#  Các assertion
# =====================================================================
def check_lab1A(c, outs):
    """A1..A6 - Lab 1A (Đặc tả & độ phức tạp)."""
    def both(code, desc, fn):
        problems = []
        ok = True
        for lang in ("cpp", "python"):
            good, detail = fn(outs[(lang, "1A")]["out"])
            if not good:
                ok = False
                problems.append("[%s] %s" % (lang, detail))
        c.check(code, ok, desc, " | ".join(problems))

    # A1: "Dung 8/8 test"
    def a1(out):
        return ("Dung 8/8 test" in out,
                "khong thay 'Dung 8/8 test'" if "Dung 8/8 test" not in out else "")
    both("A1", 'C++ va Python deu in "Dung 8/8 test"', a1)

    # A2: test (1, 0.2, 0.01) -> 1 nghiem x1 = x2 = -0.1
    def a2(out):
        target = None
        for line in out.splitlines():
            m = re.search(r"a=([-\d.]+)\s+b=([-\d.]+)\s+c=([-\d.]+)", line)
            if m:
                a, b, c_ = (float(m.group(i)) for i in (1, 2, 3))
                if (abs(a - 1) < 1e-9 and abs(b - 0.2) < 1e-9
                        and abs(c_ - 0.01) < 1e-9):
                    target = line
                    break
        if target is None:
            return False, "khong tim thay dong test a=1 b=0.2 c=0.01"
        m = re.search(r"count=(-?\d+)", target)
        if not m:
            return False, "dong '%s' khong co count=" % target.strip()
        if int(m.group(1)) != 1:
            return False, "count = %s (can = 1) tai dong '%s'" % (m.group(1), target.strip())
        mx1 = re.search(r"x1=([-\d.]+)", target)
        mx2 = re.search(r"x2=([-\d.]+)", target)
        if not mx1 or not mx2:
            return False, "dong '%s' khong co x1/x2" % target.strip()
        if abs(float(mx1.group(1)) + 0.1) > 1e-6 or abs(float(mx2.group(1)) + 0.1) > 1e-6:
            return False, "x1/x2 = %s / %s (can ca hai = -0.1)" % (
                mx1.group(1), mx2.group(1))
        return True, ""
    both("A2", "test (1, 0.2, 0.01) -> count=1, x1=x2=-0.1 (mot nghiem kep)", a2)

    # A3: dong n = 1000 cua Lab 1.2
    def a3(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 1.2")
        row = find_row(lines, 1000)
        if row is None:
            return False, "khong thay dong n = 1000 trong 'BAI 1.2'"
        got = nums(row)[1:6]          # bo cot dau tien (n), lay F1..F5
        want = [1000, 1000000, 499500, 10, 10000]
        if got != want:
            return False, "dong n=1000 cho F1..F5 = %s, can %s" % (got, want)
        if "[OK]" not in row:
            return False, "dong n=1000 khong ket thuc bang [OK]"
        return True, ""
    both("A3", "Lab 1.2 dong n=1000: 1000 1000000 499500 10 10000 [OK]", a3)

    # A4: dong n = 8 va n = 100
    def a4(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 1.2")
        row8 = find_row(lines, 8)
        row100 = find_row(lines, 100)
        if row8 is None or row100 is None:
            return False, "khong thay dong n=8 / n=100"
        if nums(row8)[1:6] != [8, 64, 28, 3, 24]:
            return False, "dong n=8 cho %s, can [8, 64, 28, 3, 24]" % nums(row8)[1:6]
        if nums(row100)[1:6] != [100, 10000, 4950, 7, 700]:
            return False, "dong n=100 cho %s, can [100, 10000, 4950, 7, 700]" % nums(row100)[1:6]
        return True, ""
    both("A4", "Lab 1.2 dong n=8: 8 64 28 3 24 va n=100: 100 10000 4950 7 700", a4)

    # A5: "Kiem tra tinh dung: [OK]"
    def a5(out):
        return ("Kiem tra tinh dung: [OK]" in out,
                "khong thay 'Kiem tra tinh dung: [OK]'" if "Kiem tra tinh dung: [OK]" not in out else "")
    both("A5", 'C++ va Python deu in "Kiem tra tinh dung: [OK]"', a5)

    # A6: dong n = 8000 cua Lab 1.3 -> so cap (A) = 31996000
    def a6(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 1.3")
        row = find_row(lines, 8000)
        if row is None:
            return False, "khong thay dong n = 8000 trong 'BAI 1.3'"
        got = nums(row)
        if len(got) < 2 or abs(got[1] - 31996000) > 0.5:
            return False, "so cap (A) = %s, can 31996000" % (got[1] if len(got) > 1 else "?")
        return True, ""
    both("A6", "Lab 1.3 dong n=8000: so cap (A) = 31996000", a6)


def check_lab2A(c, outs):
    """B1..B9 - Lab 2A (Sắp xếp & tìm kiếm)."""
    def both(code, desc, fn):
        problems = []
        ok = True
        for lang in ("cpp", "python"):
            good, detail = fn(outs[(lang, "2A")]["out"])
            if not good:
                ok = False
                problems.append("[%s] %s" % (lang, detail))
        c.check(code, ok, desc, " | ".join(problems))

    def sort_stats(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 2.1")
        if lines is None:
            return None, {}
        stats = {}
        cur = None
        for line in lines:
            m = re.match(r"\s*(Selection|Insertion|Bubble)\s+tren\b", line)
            if m:
                cur = m.group(1)
                continue
            m2 = re.search(r"=>\s*comps\s*=\s*(\d+)\s*,\s*moves\s*=\s*(\d+)", line)
            if m2 and cur:
                stats[cur] = (int(m2.group(1)), int(m2.group(2)))
        return lines, stats

    def make_sample_check(name, want_comps, want_moves):
        def fn(out):
            _, stats = sort_stats(out)
            if name not in stats:
                return False, "khong thay dong ket qua cua %s tren mau 5 2 9 1 5 6" % name
            comps, moves = stats[name]
            if comps != want_comps or moves != want_moves:
                return False, "%s: comps = %d, moves = %d (can %d / %d)" % (
                    name, comps, moves, want_comps, want_moves)
            return True, ""
        return fn

    both("B1", "Mau 5 2 9 1 5 6: Selection comps = 15, moves = 4",
         make_sample_check("Selection", 15, 4))
    both("B2", "Mau 5 2 9 1 5 6: Insertion comps = 9, moves = 6",
         make_sample_check("Insertion", 9, 6))
    both("B3", "Mau 5 2 9 1 5 6: Bubble comps = 14, moves = 6",
         make_sample_check("Bubble", 14, 6))

    # B4: bang n = 1000 - Selection 499500 o ca 3 cot
    def b4(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 2.1")
        rows = []
        started = False
        for line in lines or []:
            if "(comps / moves)" in line:
                started = True
                continue
            if started and line.strip():
                rows.append(line)
        row = None
        for line in rows:
            if line.strip().startswith("Selection"):
                row = line
                break
        if row is None:
            return False, "khong thay dong 'Selection' trong bang n = 1000"
        cnt = row.count("499500")
        if cnt != 3:
            return False, "so lan xuat hien 499500 = %d (can 3) tai dong '%s'" % (cnt, row.strip())
        return True, ""
    both("B4", "Bang n=1000: Selection co 499500 o ca 3 cot", b4)

    # B5 / B6: quick sort vs merge sort
    def make_sort_row_check(label, want_quick, want_merge):
        def fn(out):
            secs = split_sections(out)
            lines = section(secs, "BAI 2.2")
            row = find_line(lines, re.escape(label))
            if row is None:
                return False, "khong thay dong '%s' trong 'BAI 2.2'" % label
            mq = re.search(r"quick comps\s*=\s*(\d+)", row)
            mm = re.search(r"merge comps\s*=\s*(\d+)", row)
            if not mq or not mm:
                return False, "dong '%s' khong co quick/merge comps" % row.strip()
            if int(mq.group(1)) != want_quick:
                return False, "quick comps = %s (can %d)" % (mq.group(1), want_quick)
            if int(mm.group(1)) != want_merge:
                return False, "merge comps = %s (can %d)" % (mm.group(1), want_merge)
            return True, ""
        return fn

    both("B5", "n=1000 ngau nhien: quick comps = 12116, merge comps = 8697",
         make_sort_row_check("ngau nhien n=1000", 12116, 8697))
    both("B6", "n=1000 da sap: quick comps = 499500, merge comps = 5044",
         make_sort_row_check("da sap n=1000", 499500, 5044))

    # B7: tim kiem nhi phan - vet x = 23 dung 3 buoc + kiem tra 12 truy van
    def b7(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 2.3a")
        if lines is None:
            return False, "khong thay section 'BAI 2.3a'"
        idx = None
        for i, line in enumerate(lines):
            if re.search(r"Tim x\s*=\s*23\b", line):
                idx = i
                break
        if idx is None:
            return False, "khong thay khoi 'Tim x = 23'"
        steps = 0
        for line in lines[idx + 1:]:
            if line.strip().startswith("=>"):
                break
            if re.match(r"\s*step\s+\d+", line):
                steps += 1
        if steps != 3:
            return False, "vet tim x=23 co %d buoc (can 3)" % steps
        if "Kiem tra 12 truy van: [OK]" not in out:
            return False, "khong thay 'Kiem tra 12 truy van: [OK]'"
        return True, ""
    both("B7", "Vet tim kiem nhi phan x=23 dung 3 buoc + 'Kiem tra 12 truy van: [OK]'", b7)

    # B8 / B9: bang bam voi bo khoa 22 33 44 1 12
    def hash_blocks(out):
        secs = split_sections(out)
        lines = section(secs, "BAI 2.3b")
        if lines is None:
            return None, None
        start = None
        for i, line in enumerate(lines):
            if re.search(r"22\s+33\s+44\s+1\s+12", line):
                start = i
                break
        if start is None:
            return None, None
        chain = {}
        linear = None
        mode = None
        for line in lines[start:]:
            if "Chaining:" in line:
                mode = "chain"
                continue
            if "Linear probing:" in line:
                mode = "linear"
                continue
            if "probe" in line.lower():
                break
            if mode == "chain":
                m = re.match(r"\s*\[\s*(\d+)\]\s*(.*)$", line)
                if m:
                    chain[int(m.group(1))] = [int(x) for x in re.findall(r"(\d+)", m.group(2))]
            elif mode == "linear" and "[0]" in line:
                linear = line
        return chain, linear

    def b8(out):
        chain, _ = hash_blocks(out)
        if chain is None:
            return False, "khong tim thay bang chaining cho bo khoa 22 33 44 1 12"
        if chain.get(0) != [44, 33, 22]:
            return False, "o [0] = %s (can [44, 33, 22])" % chain.get(0)
        if chain.get(1) != [12, 1]:
            return False, "o [1] = %s (can [12, 1])" % chain.get(1)
        return True, ""
    both("B8", "Chaining (22 33 44 1 12): o [0] = 44 -> 33 -> 22, o [1] = 12 -> 1", b8)

    def b9(out):
        _, linear = hash_blocks(out)
        if linear is None:
            return False, "khong tim thay bang linear probing cho bo khoa 22 33 44 1 12"
        want = re.compile(r"^\[0\]22\s+\[1\]33\s+\[2\]44\s+\[3\]1\s+\[4\]12")
        if not want.match(linear.strip()):
            return False, "dong linear probing = '%s'" % linear.strip()
        return True, ""
    both("B9", "Linear probing (22 33 44 1 12): [0]22 [1]33 [2]44 [3]1 [4]12", b9)


def check_lab1B(c, outs):
    """C1..C4 - Lab 1B (Độ phức tạp thuật toán)."""
    def both(code, desc, fn):
        problems = []
        ok = True
        for lang in ("cpp", "python"):
            good, detail = fn(outs[(lang, "1B")]["out"])
            if not good:
                ok = False
                problems.append("[%s] %s" % (lang, detail))
        c.check(code, ok, desc, " | ".join(problems))

    # C1: tot nhat 1, xau nhat 1000, trung binh (n+1)/2 = 500.5
    def c1(out):
        secs = split_sections(out)
        lines = section(secs, "1B.1")
        if lines is None:
            return False, "khong thay section '1B.1'"
        best = find_line(lines, r"Tot nhat")
        worst = find_line(lines, r"Xau nhat")
        avg = find_line(lines, r"Trung binh")
        if not best or not worst or not avg:
            return False, "thieu dong Tot nhat / Xau nhat / Trung binh"
        mb = re.search(r"comps\s*=\s*(\d+)", best)
        if not mb or int(mb.group(1)) != 1:
            return False, "truong hop tot nhat: comps = %s (can 1)" % (
                mb.group(1) if mb else "?")
        mw = re.search(r"comps\s*=\s*(\d+)", worst)
        if not mw or int(mw.group(1)) != 1000:
            return False, "truong hop xau nhat: comps = %s (can 1000)" % (
                mw.group(1) if mw else "?")
        mt = re.search(r"TB\s*=\s*([\d.]+)", avg)
        ml = re.search(r"\(n\+1\)/2\s*=\s*([\d.]+)", avg)
        if not mt or abs(float(mt.group(1)) - 500.5) > 1e-3:
            return False, "TB = %s (can 500.5)" % (mt.group(1) if mt else "?")
        if not ml or abs(float(ml.group(1)) - 500.5) > 1e-3:
            return False, "ly thuyet (n+1)/2 = %s (can 500.5)" % (ml.group(1) if ml else "?")
        return True, ""
    both("C1", "1B.1: tot nhat comps = 1, xau nhat comps = 1000, trung binh = 500.5", c1)

    # C2: luy thua - naive 1000 / fast 16 (e=1000); fast 6 (e=10); fast 27 (e=1e6)
    def c2(out):
        secs = split_sections(out)
        lines = section(secs, "1B.2")
        if lines is None:
            return False, "khong thay section '1B.2'"
        got = {}
        for line in lines:
            me = re.search(r"3\^(\d+)", line)
            mn = re.search(r"naive:\s*(\d+)\s*phep nhan", line)
            mf = re.search(r"fast:\s*(\d+)\s*phep nhan", line)
            if me and mn and mf:
                got[int(me.group(1))] = (int(mn.group(1)), int(mf.group(1)))
        want = {10: (None, 6), 1000: (1000, 16), 1000000: (None, 27)}
        for e, (wn, wf) in want.items():
            if e not in got:
                return False, "khong thay dong 3^%d" % e
            naive, fast = got[e]
            if fast != wf:
                return False, "e=%d: fast = %d phep nhan (can %d)" % (e, fast, wf)
            if wn is not None and naive != wn:
                return False, "e=%d: naive = %d phep nhan (can %d)" % (e, naive, wn)
        return True, ""
    both("C2", "1B.2: e=1000 -> naive 1000 / fast 16; e=10 -> fast 6; e=1e6 -> fast 27", c2)

    # C3: F(30) = 832040, calls(rec) = 2692537, calls(memo) = 59
    def c3(out):
        secs = split_sections(out)
        lines = section(secs, "1B.3")
        row = find_row(lines, 30)
        if row is None:
            return False, "khong thay dong n = 30 trong bang Fibonacci"
        got = nums(row)
        if len(got) < 4:
            return False, "dong n=30 thieu cot: %s" % got
        if abs(got[1] - 832040) > 0.5:
            return False, "F(30) = %s (can 832040)" % got[1]
        if abs(got[2] - 2692537) > 0.5:
            return False, "calls(rec) = %s (can 2692537)" % got[2]
        if abs(got[3] - 59) > 0.5:
            return False, "calls(memo) = %s (can 59)" % got[3]
        return True, ""
    both("C3", "1B.3: F(30) = 832040, calls(rec) = 2692537, calls(memo) = 59", c3)

    # C4: 3-SUM - 236, 1037, 3935, 16057, 65151
    def c4(out):
        secs = split_sections(out)
        lines = section(secs, "1B.4")
        want = {200: 236, 400: 1037, 800: 3935, 1600: 16057, 3200: 65151}
        for n, expect in want.items():
            row = find_row(lines, n)
            if row is None:
                return False, "khong thay dong n = %d trong bang 3-SUM" % n
            got = nums(row)
            if len(got) < 2:
                return False, "dong n=%d thieu cot: %s" % (n, got)
            if abs(got[1] - expect) > 0.5:
                return False, "n=%d: so bo ba = %s (can %d)" % (n, got[1], expect)
        return True, ""
    both("C4", "1B.4: 3-SUM -> 236 / 1037 / 3935 / 16057 / 65151", c4)


def check_lab2B(c, outs):
    """D1..D5 - Lab 2B (Sắp xếp & tìm kiếm nâng cao)."""
    def both(code, desc, fn):
        problems = []
        ok = True
        for lang in ("cpp", "python"):
            good, detail = fn(outs[(lang, "2B")]["out"])
            if not good:
                ok = False
                problems.append("[%s] %s" % (lang, detail))
        c.check(code, ok, desc, " | ".join(problems))

    # D1: radix exp=1 -> 720 355 436 457 657 329 839
    def d1(out):
        want = [720, 355, 436, 457, 657, 329, 839]
        for line in out.splitlines():
            m = re.search(r"exp\s*=\s*1(?![\d])\s*:(.*)$", line)
            if m:
                got = nums(m.group(1))
                if got == want:
                    return True, ""
                return False, "vet exp=1 = %s (can %s)" % (got, want)
        for line in out.splitlines():
            if re.search(r"exp\s*=\s*1(?![\d])", line):
                got = nums(line)[1:]
                if got == want:
                    return True, ""
                return False, "vet exp=1 = %s (can %s)" % (got, want)
        return False, "khong thay dong vet 'exp=1'"
    both("D1", "2B.1: radix exp=1 -> 720 355 436 457 657 329 839", d1)

    # D2: bang dem tu
    def d2(out):
        line = find_line(out.splitlines(), r"Tong so tu")
        if line is None:
            return False, "khong thay dong thong ke tu"
        checks = (
            (r"Tong so tu\s*=\s*(\d+)", 75, "Tong so tu"),
            (r"so tu khac nhau\s*=\s*(\d+)", 45, "so tu khac nhau"),
            (r",\s*m\s*=\s*(\d+)", 63, "m"),
            (r"so lan rehash\s*=\s*(\d+)", 3, "so lan rehash"),
        )
        for rx, expect, name in checks:
            m = re.search(rx, line)
            if not m:
                return False, "thieu '%s' trong dong '%s'" % (name, line.strip())
            if abs(float(m.group(1)) - expect) > 0.5:
                return False, "%s = %s (can %d)" % (name, m.group(1), expect)
        ma = re.search(r"alpha\s*=\s*([\d.]+)", line)
        if not ma:
            return False, "thieu 'alpha' trong dong '%s'" % line.strip()
        if abs(float(ma.group(1)) - 0.714) > 0.001:
            return False, "alpha = %s (can ~0.714)" % ma.group(1)
        return True, ""
    both("D2", "2B.4: 75 tu, 45 tu khac nhau, m = 63, 3 lan rehash, alpha ~ 0.714", d2)

    # D3: tu pho bien nhat la 'the' voi 11 lan
    def d3(out):
        line = find_line(out.splitlines(), r"Top 5")
        if line is None:
            return False, "khong thay dong 'Top 5'"
        m = re.search(r"Top 5\s*:\s*(\S+?)\s*=\s*(\d+)", line)
        if not m:
            return False, "khong phan tich duoc dong Top 5: '%s'" % line.strip()
        if m.group(1) != "the":
            return False, "tu dau tien = '%s' (can 'the')" % m.group(1)
        if int(m.group(2)) != 11:
            return False, "so lan cua 'the' = %s (can 11)" % m.group(2)
        return True, ""
    both("D3", "2B.4: tu pho bien nhat la 'the' voi so lan = 11", d3)

    # D4: 2 4 1 3 5 -> 3 nghich the
    def d4(out):
        line = find_line(out.splitlines(), r"2\s+4\s+1\s+3\s+5\s*->")
        if line is None:
            return False, "khong thay dong '2 4 1 3 5 -> ... nghich the'"
        m = re.search(r"2\s+4\s+1\s+3\s+5\s*->\s*(\d+)\s*nghich the", line)
        if not m:
            return False, "khong phan tich duoc: '%s'" % line.strip()
        if int(m.group(1)) != 3:
            return False, "so nghich the = %s (can 3)" % m.group(1)
        return True, ""
    both("D4", "2B.5: 2 4 1 3 5 -> 3 nghich the", d4)

    # D5: quickselect in [OK]
    def d5(out):
        secs = split_sections(out)
        lines = section(secs, "2B.6")
        if lines is None:
            return False, "khong thay section '2B.6'"
        if "[SAI]" in "\n".join(lines):
            return False, "section Quickselect co '[SAI]'"
        if "[OK]" not in "\n".join(lines):
            return False, "section Quickselect khong co '[OK]'"
        return True, ""
    both("D5", "2B.6: phan quickselect in [OK]", d5)


def compare_languages(cpp_out, py_out):
    """So sánh các SỐ ĐẾM giữa bản C++ và bản Python (spec: cùng bộ sinh LCG
    nên hai ngôn ngữ phải cho cùng kết quả đếm)."""
    problems = []
    csecs = split_sections(cpp_out)
    psecs = split_sections(py_out)
    for title, clines in csecs.items():
        if title not in psecs:
            problems.append("section '%s' chi xuat hien o ban C++" % title)
            continue
        plines = psecs[title]
        keep = 0
        for prefix, k in KEEP_NUMS.items():
            if title.startswith(prefix):
                keep = k
                break
        ckey, cfree = {}, []
        pkey, pfree = {}, []
        for line in clines:
            if is_skip(line):
                continue
            m = ROW_KEY_RE.match(line)
            if m:
                ckey[m.group(1)] = (line, norm_line(line, keep))
            else:
                cfree.append((line, norm_line(line, keep)))
        for line in plines:
            if is_skip(line):
                continue
            m = ROW_KEY_RE.match(line)
            if m:
                pkey[m.group(1)] = (line, norm_line(line, keep))
            else:
                pfree.append((line, norm_line(line, keep)))
        if len(cfree) != len(pfree):
            problems.append("section '%s': so dong khac nhau (C++ %d, Python %d)" % (
                title, len(cfree), len(pfree)))
        else:
            for (cl, cn), (pl, pn) in zip(cfree, pfree):
                if not same_nums(cn, pn):
                    problems.append("section '%s': C++ '%s' != Python '%s'" % (
                        title, cl.strip(), pl.strip()))
        for key, (cl, cn) in ckey.items():
            if key in pkey:
                pl, pn = pkey[key]
                if not same_nums(cn, pn):
                    problems.append("section '%s': C++ '%s' != Python '%s'" % (
                        title, cl.strip(), pl.strip()))
            # khoa chi co o mot phia (vi du n = 16000 chi co o ban C++) -> bo qua
    for title in psecs:
        if title not in csecs:
            problems.append("section '%s' chi xuat hien o ban Python" % title)
    return problems


def check_cross_language(c, outs):
    """E1 - mọi số đếm xuất hiện ở cả hai ngôn ngữ đều phải bằng nhau."""
    for lab, _ in LABS:
        problems = compare_languages(outs[("cpp", lab)]["out"], outs[("python", lab)]["out"])
        c.check("E1/" + lab,
                not problems,
                "Lab %s: so dem C++ va Python giong nhau (bo qua cot thoi gian)" % lab,
                "\n".join(problems))


def check_global(c, outs):
    """F1, F2 - kiểm tra toàn cục."""
    bad = []
    for (lang, lab), data in sorted(outs.items()):
        n = data["out"].count("[SAI]")
        if n:
            bad.append("[%s %s]: %d lan '[SAI]'" % (lang, lab, n))
    c.check("F1", not bad, "Khong co dau '[SAI]' trong 8 file ket qua", "\n".join(bad))

    bad = []
    for (lang, lab), data in sorted(outs.items()):
        if data["rc"] != 0:
            detail = data["err"].strip().splitlines()
            bad.append("[%s %s]: return code = %s%s" % (
                lang, lab, data["rc"],
                (" | " + detail[-1]) if detail else ""))
    c.check("F2", not bad, "Ca 8 chuong trinh deu thoat voi return code 0", "\n".join(bad))


def check_build(c, build_info):
    """Kiem tra bien dich khong bi canh bao (yeu cau -Wall: 0 warning)."""
    bad = []
    for lab, (rc, err) in sorted(build_info.items()):
        if rc != 0:
            bad.append("[%s] bien dich that bai (rc=%d): %s" % (lab, rc, err.strip()[:300]))
        elif err.strip():
            bad.append("[%s] co canh bao: %s" % (lab, err.strip()[:300]))
    c.check("Z1", not bad, "Bien dich 4 bai C++ thanh cong va KHONG co canh bao (-Wall)",
            "\n".join(bad))


# =====================================================================
#  main
# =====================================================================
def main():
    print("=" * 70)
    print(" KIEM TRA 'KET QUA CAN DAT' - DSA_Buoi1.md (Buoi 1)")
    print(" Sinh vien: Nguyen Van Trai - MSSV %s - Lop E25CQCE02-N" % MSSV)
    print("=" * 70)

    print("[1/4] Bien dich 4 bai C++ vao %s/ ..." % os.path.relpath(BUILD_DIR, ROOT))
    build_info = build_cpp()
    for lab, (rc, err) in sorted(build_info.items()):
        state = "OK" if rc == 0 else "LOI"
        warn = " (co canh bao!)" if (rc == 0 and err.strip()) else ""
        print("      %s %s: %s%s" % (CXX, lab, state, warn))

    print("[2/4] Chay 4 chuong trinh C++ ...")
    outs = run_all()
    for (lang, lab), data in sorted(outs.items()):
        print("      %-6s %-3s: return code = %s, %d dong output" % (
            lang, lab, data["rc"], len(data["out"].splitlines())))

    print("[3/4] Kiem tra cac muc tieu ...")
    print("-" * 70)
    c = Checker()
    check_build(c, build_info)
    check_lab1A(c, outs)
    check_lab2A(c, outs)
    check_lab1B(c, outs)
    check_lab2B(c, outs)
    check_cross_language(c, outs)
    check_global(c, outs)

    failed = c.summary()
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
