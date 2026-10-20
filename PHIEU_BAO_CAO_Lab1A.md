# Phiếu báo cáo — Lab 1A (trên lớp)

**Môn học:** Cấu trúc dữ liệu và Giải thuật (INT1306_CLC) — Học viện Công nghệ Bưu chính Viễn thông, Cơ sở TP.HCM
**Bài thực hành:** Buổi 1 — Chương 1 (Giới thiệu CTDL & GT) · Lab 1A: Đặc tả thuật toán và phân tích độ phức tạp
**Mã nguồn:** `cpp/lab1A_do_phuc_tap.cpp` · `python/lab1A_do_phuc_tap.py` · `tools/verify_1_1.cpp` (chương trình kiểm chứng riêng cho câu 1.1-1)

> Quy ước trích dẫn số liệu: mọi giá trị đo trong báo cáo này được chép **nguyên văn** từ các file log
> `output/cpp/N25DECE085_Lab1A_output.txt` và `output/python/N25DECE085_Lab1A_output.txt` (dấu thập phân theo quy ước
> của log: `12.5530` = 12,5530 ms). Các ký hiệu toán học dùng LaTeX nội tuyến `$...$`.

---

## 1. Thông tin chung

| Thông tin | |
|---|---|
| Họ tên — MSSV — Lớp | Nguyễn Văn Trãi — N25DECE085 — E25CQCE02-N |
| Bài lab | Lab 1A (trên lớp) — Buổi 1, Chương 1 & 2 |
| Ngôn ngữ | C++17 và Python 3.8+ (thực hiện cả hai) |
| Số test [OK] / tổng | **12 / 12** (giống nhau ở bản C++ và bản Python): bài 1.1 đạt `Dung 8/8 test`; bài 1.2 đạt `[OK]` ở cả 3 dòng n = 8, 100, 1000; bài 1.3 đạt `Kiem tra tinh dung: [OK]` |
| Các bài đã hoàn thành | 1.1, 1.2, 1.3 |
| Khó khăn gặp phải | (1) Bài 1.1: hiểu sai mục đích của phép so sánh `delta == 0` với số thực dấu phẩy động — phải in Δ ra mới thấy Δ = 6.938893903907228e-18 ≠ 0, dù trực giác toán học nói Δ = 0; đã viết thêm `tools/verify_1_1.cpp` để kiểm chứng từng test thay vì đoán. (2) Bài 1.2: quy ước đếm của F4 là số lần **nhân đôi** nên kết quả là ⌈log2 n⌉ = 10 với n = 1000 chứ không phải log2 1000 ≈ 9.97; F5 mới là n·⌈log2 n⌉. (3) Bài 1.3: cột thời gian của Python rất nhiễu vì thời gian quá nhỏ (0.0380–0.4199 ms) — phải lặp 20 lần rồi lấy trung bình (giống bản C++), nếu không thì tỉ số ti không ổn định; thêm vào đó phải chọn n = 1000…8000 vì Python chậm hơn C++ hàng trăm lần. |

---

## 2. Kết quả chạy (trích từ file output)

### 2.1. Bài 1.1 — Giải phương trình bậc hai (nguồn: log C++ và log Python, giống nhau)

| a | b | c | count | x1 | x2 | Kết quả |
|---|---|---|---|---|---|---|
| 1.0000 | −3.0000 | 2.0000 | 2 | 1.0000 | 2.0000 | `[OK]` |
| 1.0000 | 2.0000 | 1.0000 | 1 | −1.0000 | −1.0000 | `[OK]` |
| 1.0000 | 0.0000 | 1.0000 | 0 | — | — | `[OK]` |
| 2.0000 | −7.0000 | 3.0000 | 2 | 0.5000 | 3.0000 | `[OK]` |
| 1.0000 | 0.2000 | 0.0100 | **1** | **−0.1000** | **−0.1000** | `[OK]` |
| 0.0000 | 2.0000 | −4.0000 | 1 | 2.0000 | 2.0000 | `[OK]` |
| 0.0000 | 0.0000 | 0.0000 | −1 | — | — | `[OK]` (vô số nghiệm) |
| 0.0000 | 0.0000 | 5.0000 | 0 | — | — | `[OK]` (vô nghiệm) |

Kết luận dòng cuối của mục 1.1 trong log: `Dung 8/8 test`. Test thứ 5 `(1, 0.2, 0.01)` cho **một nghiệm kép −0.1** đúng như yêu cầu.

### 2.2. Bài 1.2 — Đếm phép toán cơ bản (giống nhau ở C++ và Python)

| n | F1 | F2 | F3 | F4 | F5 | Khớp công thức? |
|---|---|---|---|---|---|---|
| 8 | 8 | 64 | 28 | 3 | 24 | `[OK]` |
| 100 | 100 | 10000 | 4950 | 7 | 700 | `[OK]` |
| 1000 | 1000 | 1000000 | 499500 | **10** | 10000 | `[OK]` |

Đối chiếu với công thức đóng đã cài: F1 = n, F2 = n², F3 = n(n−1)/2, F4 = ⌈log2 n⌉, F5 = n·⌈log2 n⌉.
Với n = 8: F4 = ⌈log2 8⌉ = 3 và F5 = 8 × 3 = 24 — khớp.

### 2.3. Bài 1.3 — Thực nghiệm nhân đôi n

**Bản C++** (`n = 2000 … 16000`, `output/cpp/N25DECE085_Lab1A_output.txt`):

| n | so cap (A) | A (ms) | tiA | B (ms) | tiB | C (ms) | tiC |
|---|---|---|---|---|---|---|---|
| 2000 | 1999000 | 0.8177 | 0.0000 | 0.0581 | 0.0000 | 0.0569 | 0.0000 |
| 4000 | 7998000 | 3.1340 | **3.8330** | 0.1675 | **2.8830** | 0.2036 | **3.5755** |
| 8000 | 31996000 | 12.5530 | **4.0054** | 0.3565 | **2.1278** | 0.2251 | **1.1057** |
| 16000 | 127992000 | 49.1087 | **3.9121** | 0.7277 | **2.0413** | 0.4269 | **1.8965** |

**Bản Python** (`n = 1000 … 8000`, `output/python/N25DECE085_Lab1A_output.txt`):

| n | so cap (A) | A (ms) | tiA | B (ms) | tiB | C (ms) | tiC |
|---|---|---|---|---|---|---|---|
| 1000 | 499500 | 25.1918 | 0.0000 | 0.1077 | 0.0000 | 0.0380 | 0.0000 |
| 2000 | 1999000 | 117.9800 | **4.6833** | 0.2580 | **2.3952** | 0.0988 | **2.6003** |
| 4000 | 7998000 | 429.8267 | **3.6432** | 0.5849 | **2.2671** | 0.1725 | **1.7461** |
| 8000 | 31996000 | 1672.4756 | **3.8910** | 1.2849 | **2.1968** | 0.4199 | **2.4343** |

Ghi chú kiểm chứng:

- Cột `so cap (A)` luôn bằng đúng n(n−1)/2 (n = 8000 → 31996000), vì dữ liệu là **hoán vị** của 0..n−1 (không có phần tử trùng) → đây là trường hợp xấu nhất của cách A.
- Ở `n = 8000` cùng một thuật toán A mất **12.5530 ms (C++)** so với **1672.4756 ms (Python)** → tỉ lệ ≈ **133 lần**; đây là lý do bản Python của lab này chỉ chạy tới n = 8000 (Phụ lục B ghi nhận quy tắc "vòng lặp lồng nhau trong Python chậm hơn C++ ~50 lần"; ở đây đo thực tế là ~133 lần).
- `Kiem tra tinh dung: [OK]` ở cả hai bản.

### 2.4. Kiểm chứng riêng cho câu 1.1-1 — `tools/verify_1_1.cpp`

Biên dịch và chạy `g++ -O2 -std=c++17 -Wall -o /tmp/opencode/verify tools/verify_1_1.cpp && /tmp/opencode/verify`, in ra (trích đoạn quan trọng, EPS = 1e-9):

```
--- Test 5 : a = 1, b = 0.2, c = 0.01   (NGHIEM KEP - truong hop gay loi khi so sanh delta == 0) ---
  delta = b*b - 4*a*c              : 6.938893903907228e-18
  delta == 0 ?                    : SAI (false)
  |delta| <= 1e-9 ?               : DUNG (true)
  Cong thuc goc (-b +- sqrt(d))/(2a): x1 = -0.100000001317089, x2 = -0.099999998682911
     -> so nghiem theo cong thuc goc: 2 (HAI nghiem PHAN BIET)
  Nhanh EPS (|delta| <= 1e-9)       : count = 1, x1 = -0.1, x2 = -0.1
```

```
--- Test 6 : a = 0, b = 2, c = -4   (a = 0 -> phuong trinh bac nhat) ---
  Cong thuc goc (-b +- sqrt(d))/(2a): KHONG AP DUNG (a = 0, chia 0)
  Nhanh EPS (|delta| <= 1e-9)       : count = 1, x1 = 2, x2 = 2
```

Đối chiếu 8 test còn lại (để thấy chỉ một test là “nghiệm kép do số thập phân”): Test 1 (1,−3,2): Δ = 1.000000000000000e+00; Test 2 (1,2,1): Δ = 0.000000000000000e+00 (`delta == 0` → DUNG); Test 3 (1,0,1): Δ = −4.000000000000000e+00; Test 4 (2,−7,3): Δ = 2.500000000000000e+01; Test 7 (0,0,0): Δ = 0 và nhánh EPS cho count = −1; Test 8 (0,0,5): Δ = 0 và nhánh EPS cho count = 0.

---

## 3. Trả lời câu hỏi

| Câu hỏi | Trả lời |
|---|---|
| **1.1-1** | **Vì sao test (1, 0.2, 0.01) cho kết quả sai nếu viết `if (delta == 0)`?**<br><br>Số thực dấu phẩy động (IEEE-754 double, 53 bit mantissa) **không biểu diễn chính xác** mọi số thập phân, nên phép so sánh bằng `==` với 0 là không đáng tin. Cụ thể: giá trị double gần nhất của 0,2 là `0.200000000000000011102230246251565404236316680908203125` (lệch +1,11·10⁻¹⁷). Do đó:<br>• `b*b` = (0,2)² được làm tròn về `0.04000000000000001` (giá trị double `0.0400000000000000077715611723760957829654216766357421875`);<br>• `4*a*c` = 4 × 0,01 = `0.04` — nhân với lũy thừa của 2 là phép chính xác (chỉ dịch dấu mũ), nên `4*a*c` bằng đúng double của 0,04 (`0.04000000000000000083266726846886740531772375106811523437500`);<br>• hiệu của hai số này: `Δ = b*b − 4*a*c = 6.938893903907228e-18` — **không bằng 0** (đây chính là giá trị chương trình `tools/verify_1_1.cpp` in ra).<br><br>Vì `delta == 0` là **false**, chương trình rơi vào nhánh “Δ > 0” và theo công thức gốc cho hai nghiệm **phân biệt**: `x1 = -0.100000001317089` và `x2 = -0.099999998682911` (khác nhau), trong khi nghiệm thật của `x² + 0,2x + 0,01 = 0` là **nghiệm kép** x = −0,1 (trong số học Δ = 0,2² − 4·1·0,01 = 0).<br><br>Khi dùng đúng quy tắc `fabs(delta) ≤ EPS` với EPS = 1e-9 thì 6,94·10⁻¹⁸ ≤ 1e-9 → nhánh nghiệm kép, `x = -b/(2a) = -0.1`, kết quả đúng và khớp `[OK]` trong log.<br><br>Tổng quát: khi so sánh số thực phải dùng sai số (so sánh độ lớn Δ với EPS, hoặc dùng `std::fma`/công thức ổn định hơn), tuyệt đối không dùng phép bằng `==` cho số thực. |
| **1.1-2** | **Thuật toán trong slide vi phạm tính chất nào khi a = 0? Bản của bạn khắc phục ra sao?**<br><br>Thuật toán trong slide chỉ xét trường hợp `a ≠ 0` và dùng công thức nghiệm `x = (-b ± √Δ)/(2a)`. Khi người dùng nhập `a = 0` thì:<br>• **Vi phạm tính tổng quát**: miền đầu vào của bài toán là *mọi* bộ hệ số thực (a, b, c) ∈ ℝ³, còn thuật toán bỏ sót trường hợp a = 0 — tức nó không giải được toàn bộ bài toán đã đặt ra.<br>• **Vi phạm tính hữu hạn**: công thức chia cho `2a = 0` → phép chia cho 0 (trong C++ cho ±inf/NaN, trong Python là `ZeroDivisionError`), thuật toán không dừng sau hữu hạn bước với đầu vào hợp lệ.<br>• **Vi phạm tính đúng đắn**: kết quả trả về (số nghiệm và các nghiệm) sai so với phương trình thực tế `bx + c = 0`.<br><br>**Cách khắc phục trong bản của tôi** — kiểm tra `fabs(a) < EPS` ngay đầu hàm `solveQuadratic` (EPS = 1e-9), trước khi tính Δ:<br>• `fabs(a) < EPS` **và** `fabs(b) < EPS`: phương trình suy biến thành `c = 0`. Nếu `fabs(c) < EPS` thì đúng với mọi x → **vô số nghiệm**, trả `count = -1`; ngược lại → **vô nghiệm**, trả `count = 0`.<br>• `fabs(a) < EPS` **và** `fabs(b) ≥ EPS`: phương trình bậc nhất `bx + c = 0` → `x = -c/b`, **một nghiệm**, trả `count = 1`.<br>• Ngược lại (fabs(a) ≥ EPS) mới tính Δ = b² − 4ac và áp dụng: Δ < −EPS → 0 nghiệm; fabs(delta) ≤ EPS → nghiệm kép x = −b/(2a); Δ > EPS → hai nghiệm, có hoán đổi x1 ↔ x2 nếu cần để luôn có x1 < x2 (trường hợp a < 0 làm thứ tự bị đảo).<br><br>Kết quả: **8/8 test `[OK]`** ở cả bản C++ lẫn bản Python, gồm đủ ba ca a = 0 (test 6, 7, 8). Chương trình kiểm chứng cũng in rõ cho test 6: `Cong thuc goc ... KHONG AP DUNG (a = 0, chia 0)` trong khi nhánh EPS cho `count = 1, x1 = 2, x2 = 2`. |
| **1.2-1** | **Lớp Big-O của F1…F5**<br><br>Công thức đếm được và lớp tương ứng:<br>• **F1**: vòng `for i = 0..n-1` chạy n lần, T(n) = n → **O(n)**.<br>• **F2**: hai vòng lồng nhau, T(n) = n·n = n² → **O(n²)**.<br>• **F3**: vòng ngoài n lần, vòng trong (n−1−i) lần, T(n) = n(n−1)/2 → **O(n²)**.<br>• **F4**: mỗi lượt nhân đôi i, số lượt = ⌈log2 n⌉ → **O(log n)**.<br>• **F5**: n lượt ngoài, mỗi lượt ⌈log2 n⌉ lượt trong, T(n) = n·⌈log2 n⌉ → **O(n log n)**.<br><br>Đối chiếu với log: n = 8 → (8, 64, 28, 3, 24); n = 100 → (100, 10000, 4950, 7, 700); n = 1000 → (1000, 1000000, 499500, 10, 10000) — khớp công thức đóng ở cả 3 dòng (`[OK]`). |
| **1.2-2** | **Vì sao F3 (khoảng một nửa F2) vẫn cùng lớp O(n²)? Liên hệ định nghĩa Big-O (hằng số C và K).**<br><br>**Định nghĩa:** $f(n) = O(g(n))$ nếu tồn tại các hằng số $C > 0$, $K > 0$ và $n_0$ sao cho $0 \le f(n) \le C\cdot g(n)$ với mọi $n \ge n_0$. Big-O chỉ **chặn trên** mức tăng của $f$ và **bỏ qua hệ số hằng** — nó không nói gì về thời gian thực thi cụ thể.<br><br>• F2: $T_2(n) = n^2$ nên $T_2(n) \le 1\cdot n^2$ → chọn $C = 1$, $K = 2$.<br>• F3: $T_3(n) = \frac{n(n-1)}{2} \le \frac{n^2}{2} \le 1\cdot n^2$ → có thể chọn $C = 1$, $K = 2$ (hoặc chọn $C = \tfrac12$, $K = 2$ vì $\frac{n(n-1)}{2} \le \frac12 n^2$).<br><br>Vậy cả hai thoả cùng một cặp (C, K) → cùng lớp **O(n²)**. Hệ số 1/2 chỉ là hằng số bị Big-O “hấp thụ”: nó làm F3 chạy nhanh hơn thực tế (ví dụ n = 1000: 499500 so với 1000000 phép toán, đúng một nửa) nhưng **không** đổi lớp phức tạp.<br><br>Lưu ý thêm: $K$ không duy nhất — vì $n^2 \le n^K$ với mọi $n \ge 1$ khi $K \ge 2$, nên bất kỳ $K \ge 2$ nào cũng là một chứng minh hợp lệ cho O(n²). Ngược lại, $O(n^{1.9})$ thì **không** chứa được F2 (vì $n^2$ vượt quá mọi $C\,n^{1.9}$ khi n → ∞), nên O(n²) là lớp nhỏ nhất (chính xác nhất) chứa được cả F2 và F3. |
| **1.2-3** | **Vì sao F4 với n = 1000 cho kết quả 10 mà không phải log2 1000 ≈ 9.97?**<br><br>F4 đếm **số lần lặp** của đoạn `i = 1; while (i < n) { cnt++; i *= 2; }`. Sau $k$ lần nhân đôi, $i = 2^k$; vòng lặp chỉ dừng khi $i \ge n$, tức $2^k \ge n \iff k \ge \log_2 n$. Số lần lặp nhỏ nhất thoả mãn là vì vậy $k = \lceil \log_2 n \rceil$.<br><br>Với $n = 1000$: $2^9 = 512 < 1000 \le 1024 = 2^{10}$ → cần **10 lần nhân đôi** (sau 9 lần thì $i = 512$ vẫn < 1000 nên vòng lặp tiếp tục; sau 10 lần thì $i = 1024 \ge 1000$ nên dừng). Mà $\log_2 1000 \approx 9.9658$ **không phải số nguyên**, nên phải làm tròn lên: $\lceil 9.9658\rceil = 10$.<br><br>Lý do thứ hai, mang tính bản chất: **số lần thực hiện một vòng lặp luôn là số nguyên**, nên kết quả đếm được bắt buộc phải là số nguyên — 9,97 về mặt toán học là sai (không có cách nào làm 9,97 lượt). Vì vậy hàm `ceilLog2` có sẵn được dùng cho `formulaF4` (= ⌈log2 n⌉) và `formulaF5` (= n·⌈log2 n⌉). Kiểm chứng thêm: n = 8 → ⌈log2 8⌉ = 3 (khớp cột F4 = 3), n = 100 → ⌈log2 100⌉ = 7 (khớp cột F4 = 7). |
| **1.3-1** | **Điền bảng thời gian đo được trên máy bạn và kết luận bậc của A, B, C.**<br><br>Bảng đo trên máy của tôi (C++), xem mục 2.3:<br>`n = 2000: A 0.8177 (ti 0.0000), B 0.0581 (ti 0.0000), C 0.0569 (ti 0.0000)`<br>`n = 4000: A 3.1340 (ti 3.8330), B 0.1675 (ti 2.8830), C 0.2036 (ti 3.5755)`<br>`n = 8000: A 12.5530 (ti 4.0054), B 0.3565 (ti 2.1278), C 0.2251 (ti 1.1057)`<br>`n = 16000: A 49.1087 (ti 3.9121), B 0.7277 (ti 2.0413), C 0.4269 (ti 1.8965)`<br><br>**Kết luận** (dựa trên tỉ số $t_i = T(n)/T(n/2)$):<br>• **Cách A (so sánh mọi cặp):** $t_{iA} = 3.8330 \rightarrow 4.0054 \rightarrow 3.9121 \approx 4$. Vì $T(2n) = 4T(n)$ đúng với $T(n) = k n^2$ nên **A thuộc O(n²)** (khớp cột `so cap (A)` = n(n−1)/2).<br>• **Cách B (sắp xếp rồi so sánh phần tử kề nhau):** $t_{iB} = 2.8830 \rightarrow 2.1278 \rightarrow 2.0413 \approx 2{,}1\text{–}2{,}9$. Đây là dấu hiệu của **O(n log n)**: với $T(n) = c\,n\log_2 n$ thì $\frac{T(n)}{T(n/2)} = 2\cdot\frac{\log_2 n}{\log_2 n - 1} = 2\left(1 + \frac{1}{\log_2 n - 1}\right) > 2$ và tiến dần tới 2 khi n lớn — đúng như giá trị đo được (với n = 8000: $2(1 + 1/12) \approx 2.17$, đo được 2.1278).<br>• **Cách C (tập băm):** $t_{iC} = 3.5755 \rightarrow 1.1057 \rightarrow 1.8965 \approx 2$ (nhiễu vì thời gian chỉ ~0,2–0,4 ms) → **C thuộc O(n)** trong trường hợp trung bình.<br><br>Bản Python cho kết luận y hệt: $t_{iA} = 4.6833,\ 3.6432,\ 3.8910 \approx 4$; $t_{iB} = 2.3952,\ 2.2671,\ 2.1968 \approx 2.2$; $t_{iC} = 2.6003,\ 1.7461,\ 2.4343 \approx 2$. Hai dòng đầu của mỗi bảng bị nhiễu vì thời gian quá nhỏ (theo hướng dẫn của đề), nên tôi lấy giá trị ở các dòng sau để kết luận. |
| **1.3-2** | **Ước lượng thời gian của cách A khi n = 1 000 000. Nêu cách tính.**<br><br>Quan sát cột thời gian của A: 3.1340 → 12.5530 → 49.1087 (n = 4000, 8000, 16000), tức $t_{iA}\approx 4$ ⇒ dạng hàm thời gian là $T(n) = k\,n^2$. Vì vậy khi nhân kích thước gấp $r$ lần thì thời gian tăng gấp $r^2$ lần.<br><br>**Cách tính (lấy dòng n = 8000):**<br>$T(8000) = 12.5530$ ms; $\left(\frac{1\,000\,000}{8000}\right)^2 = 125^2 = 15\,625$.<br>$T(1\,000\,000) \approx 12.5530 \times 15\,625 = 196\,140.6$ ms $\approx$ **196,14 s ≈ 3 phút 16 giây**.<br><br>**Đối chiếu bằng dòng n = 16000:** $T(16000) = 49.1087$ ms; $\left(\frac{1\,000\,000}{16000}\right)^2 = 62.5^2 = 3906.25$.<br>$T(1\,000\,000) \approx 49.1087 \times 3906.25 = 191\,830.9$ ms ≈ **191,83 s** — hai cách ngoại suy lệch nhau ~2%, nên ước lượng đáng tin: **khoảng 192–196 giây (≈ 3,2–3,3 phút)**.<br><br>**Kiểm tra độc lập bằng số phép toán:** A thực hiện $n(n-1)/2$ phép so sánh. Ở n = 8000 có 31 996 000 phép so sánh trong 12.5530 ms → tốc độ $2.549\times10^6$ phép/ms. Với n = 10⁶ cần $\frac{10^6\cdot999\,999}{2} = 4.999995\times10^{11}$ phép so sánh → $4.999995\times10^{11} / (2.549\times10^6) \approx 196\,150$ ms ≈ **196 s**, trùng khớp với ngoại suy theo thời gian.<br><br>Lưu ý tương phản: cùng phép ngoại suy đó trên bản Python (1672.4756 ms ở n = 8000) cho $1672.4756 \times 15\,625 \approx 26\,132$ s ≈ **7,26 giờ** — lý do bản Python của lab chỉ chạy tới n = 8000. |
| **1.3-3** | **Vì sao chương trình dùng dữ liệu không có phần tử trùng? Nếu dữ liệu có phần tử trùng ngay đầu mảng thì thời gian A thay đổi thế nào?**<br><br>Dữ liệu được sinh bằng `randomPermutation` là một **hoán vị của 0..n−1**, tức không có hai phần tử nào bằng nhau. Với cách A (duyệt mọi cặp i < j) đây chính là **trường hợp xấu nhất**: muốn kết luận “không có phần tử trùng” thì buộc phải so sánh **toàn bộ** $n(n-1)/2$ cặp — ở n = 8000 là **31 996 000** phép so sánh (đúng bằng cột `so cap (A)` trong log, và bằng đúng ở **mọi** dòng n = 2000…16000). Hơn nữa con số này là **xác định**, không phụ thuộc thứ tự của dữ liệu, nên nó cũng là cơ sở để đo đúng bậc O(n²).<br><br>Nếu dữ liệu **có phần tử trùng ngay đầu mảng** (a[0] == a[1]) thì A phát hiện ra ngay ở **lần so sánh đầu tiên** (i = 0, j = 1 → a[0] == a[1] → trả về true), tức chỉ **1 phép so sánh** thay vì 31 996 000 → thời gian giảm từ $O(n^2)$ xuống **O(1)**, — tức là giảm từ O(n²) xuống O(1), tỉ lệ 31 996 000 lần phép so sánh. (Ngược lại, nếu cặp trùng nằm ở cuối mảng thì A vẫn phải quét gần hết các cặp.)<br><br>B và C không đổi bậc khi dữ liệu có trùng: B vẫn phải sắp xếp trước nên chi phí chủ đạo vẫn là O(n log n) (tìm trùng chỉ làm nó dừng sớm hơn một chút), C vẫn là O(n) trung bình — cả hai đều được chi phối bởi công việc chính của chúng, không phải bởi việc săn trùng. |
| **1.3-4** | **Trường hợp xấu nhất của cách C là gì? Khi nào bảng băm mất O(1)?**<br><br>**Trường hợp xấu nhất:** mọi khóa cùng đụng độ vào **một bucket duy nhất** (đụng độ tối đa). Với `std::unordered_set`, `std::hash<int>` là hàm nhận dạng nên bucket = `hash(k) mod bucket_count`; kẻ tấn công chỉ cần chọn các khóa cùng dư với số bucket (0, B, 2B, …) là tất cả rơi vào cùng một bucket. Khi đó mỗi phép `insert`/`find` phải duyệt chuỗi dài tối đa n phần tử → **O(n) mỗi phép, O(n²) cho cả lượt**, mất hoàn toàn ưu điểm O(1). (Trong `unordered_set` C++, đây cũng là lý do bảng phải dùng hash “random hóa”/seed ngẫu nhiên để chống tấn công.)<br><br>**Bảng băm mất O(1) khi:**<br>(i) **Đụng độ nhiều** — hàm băm yếu, hoặc khóa đầu vào bất ngẫu nhiên/đối kháng (tập dữ liệu xấu), khiến nhiều khóa dồn vào cùng một bucket;<br>(ii) **Hệ số tải α = n/m tiến gần 1** — chuỗi (chaining) hoặc cụm ô (open addressing) dài ra, độ dài trung bình tăng tuyến tính/thô;<br>(iii) **Hàm băm không trộn tốt các bit** — ví dụ `h(k) = k mod 2^r` chỉ dùng r bit thấp, nên mọi khóa cùng r bit thấp đều đụng độ;<br>(iv) **Phải resize/rehash** (bảng đầy, tăng kích thước) — một lần rehash tốn O(n) (và O(n) bộ nhớ), tuy nhiên *khấu hao* vẫn O(1) mỗi lần chèn nếu coi việc co giãn theo nhân đôi;<br>(v) **Quá nhiều phần tử bị xoá** — bảng trở nên “rỗng rải rác”, thời gian tìm tăng lên; riêng với open addressing, xoá phải cẩn thận (đánh dấu tombstone) nếu không sẽ cắt chuỗi thăm dò và làm một khóa còn nằm trong bảng nhưng không tìm được. |

---

## 4. Ghi chú thêm

- Bộ sinh LCG dùng chung cho cả C++ và Python (`seed = 2026` cho bài 1.3, `seed = 99` cho bài 2.2) nên **hai bản sinh ra cùng một dữ liệu và cho kết quả đếm giống hệt nhau**; chỉ cột thời gian (ms) là khác nhau giữa hai ngôn ngữ.
- Các bộ đếm đặt ở đúng dòng `(*)` theo đặc tả: `comps` chỉ tính phép so sánh khóa, `moves` tính swap (Selection, Bubble) hoặc phép dịch `a[j+1] = a[j]` (Insertion), `pairComparisons` của cách A tăng đúng một lần mỗi cặp i < j.
