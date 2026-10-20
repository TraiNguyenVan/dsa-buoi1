# Phiếu báo cáo — Lab 1B (về nhà)

**Học viện Công nghệ Bưu chính Viễn thông — Cơ sở TP.HCM** · Khoa Công nghệ Thông tin 2
Môn học: Cấu trúc dữ liệu và Giải thuật (INT1306_CLC) · Học kỳ 1, năm học 2026–2027

---

## 1. Thông tin chung

| Thông tin | |
|---|---|
| Họ tên — MSSV — Lớp | Nguyễn Văn Trãi — N25DECE085 — E25CQCE02-N |
| Bài lab | Lab 1B (về nhà) — Độ phức tạp thuật toán |
| Ngôn ngữ | C++17 (`g++ -O2 -std=c++17 -Wall`) và Python 3.8+ (thực hiện cả hai) |
| Số test [OK] / tổng | **14 / 14** (C++ và Python cho kết quả giống hệt nhau: 1B.1 × 1, 1B.2 × 3, 1B.3 × 5, 1B.4 × 5; 0 dòng `[SAI]`) |
| Các bài đã hoàn thành | 1B.1 (Tìm kiếm tuyến tính), 1B.2 (Lũy thừa nhanh), 1B.3 (Fibonacci ba cách), 1B.4 (Bài toán 3-SUM) |
| Khó khăn gặp phải | (1) **Quy ước đếm phép nhân của `powFast`**: khung bắt buộc đếm cả phép bình phương cơ số ở *mọi* vòng lặp (kể cả vòng cuối khi `e` đã bằng 1), nên công thức là `bit_length(e) + popcount(e)` chứ không phải `2·bit_length(e) - 1` như bản tối ưu — đây là lý do `e = 10^6` ra đúng 27 phép nhân. (2) **Giới hạn đoạn tìm kiếm trong `threeSumBinary`**: tìm trong cả mảng sẽ trả về chỉ số `k ≤ j` (ví dụ khi `a[i] + 2·a[j] = 0` thì tìm thấy chính `a[j]`), sinh ra bộ ba không hợp lệ và đếm trùng cùng một tập giá trị. (3) **Độ phân giải của đồng hồ ở mức mili-giây**: ở 1B.3-2 thời gian `fibRec(30)` chỉ ~2 ms nên tỷ số `T(32)/T(30)` đo được (1.515) không đủ tin cậy; phải dùng bản Python (2.621) hoặc tỷ số số lời gọi (2.6180) mới kiểm chứng được `φ²`. (4) Ở 1B.4 bản C++ dừng bản $O(n^3)$ ở `n = 1600` (giá trị `-1.000` ở dòng `n = 3200`), bản Python dừng ở `n = 400`, nên cột `b` của bảng 3-SUM phải được đọc cẩn thận. |

---

## 2. Kết quả chạy (trích từ file output)

Nguồn: `output/cpp/N25DECE085_Lab1B_output.txt` và `output/python/N25DECE085_Lab1B_output.txt`.
Dữ liệu ngẫu nhiên sinh từ cùng một bộ LCG trong file khung nên **hai bản cho cùng kết quả đếm**; chỉ cột thời gian (ms) khác nhau.

### 2.1 · Bài 1B.1 — Tìm kiếm tuyến tính (n = 1000, hoán vị của 1..1000)

| Trường hợp | Số phép so sánh | Ghi chú |
|---|---|---|
| Tốt nhất (x = a[0]) | **1** | dừng ngay ở vị trí 0, trả về `pos = 0` |
| Xấu nhất (x không có trong mảng) | **1000** | quét hết mảng, trả về −1 |
| Trung bình (tìm lần lượt mọi phần tử) | tổng **500500**, TB **500.500** | lý thuyết `(n+1)/2 = 500.500` → `[OK]` |

### 2.2 · Bài 1B.2 — Lũy thừa nhanh mod $p = 10^9+7$

| $e$ | Kết quả $3^e \bmod p$ | `powNaive` | `powFast` | Kiểm tra |
|---|---|---|---|---|
| 10 | 59049 | 10 | **6** | `[OK]` |
| 1000 | 56888193 | 1000 | **16** | `[OK]` |
| 1 000 000 | 64935414 | 1 000 000 | **27** | `[OK]` |

Đối chiếu công thức `bit_length(e) + popcount(e)`: $10 = 1010_2$ → 4 + 2 = 6; $1000 = 1111101000_2$ → 10 + 6 = 16; $10^6 = 11110100001001000000_2$ → 20 + 7 = 27.

### 2.3 · Bài 1B.3 — Fibonacci ba cách

| $n$ | $F(n)$ | số lời gọi `fibRec` | số lời gọi `fibMemo` | `fibRec` (ms) C++ | `fibRec` (ms) Python |
|---|---|---|---|---|---|
| 10 | 55 | 177 | 19 | 0.001 | 0.014 |
| 20 | 6765 | 21891 | 39 | 0.028 | 1.243 |
| 25 | 75025 | 242785 | 49 | 0.262 | 14.647 |
| 30 | 832040 | 2 692 537 | 59 | 2.321 | 162.626 |
| 32 | 2178309 | 7 049 155 | 63 | 3.517 | 426.306 |

Tất cả các dòng `[OK]` (đều kiểm tra `fibRec = fibMemo = fibIter`). Thêm: `F(90) = 2880067194370816120` (in bằng `fibIter`; `fibRec(90)` sẽ chạy hàng trăm năm).

### 2.4 · Bài 1B.4 — 3-SUM (dữ liệu `distinctData(n, 7)`, các phần tử đôi một khác nhau)

| $n$ | số bộ ba | $O(n^3)$ (ms) | $O(n^2\log n)$ (ms) | $O(n^2)$ (ms) | ba cách khớp? | số mũ ước lượng `b` (C++) |
|---|---|---|---|---|---|---|
| 200 | 236 | 0.753 | 0.206 | 0.073 | `[OK]` | — |
| 400 | 1037 | 5.812 | 0.916 | 0.293 | `[OK]` | `n^2.948 \| n^2.157 \| n^1.995` |
| 800 | 3935 | 46.134 | 4.311 | 1.148 | `[OK]` | `n^2.989 \| n^2.234 \| n^1.971` |
| 1600 | 16057 | 413.159 | 22.366 | 5.087 | `[OK]` | `n^3.163 \| n^2.375 \| n^2.148` |
| 3200 | 65151 | (−1.000, bỏ qua) | 99.946 | 20.741 | `[OK]` | `n^2.160 \| n^2.028` |

Bản Python cho cùng số bộ ba (236, 1037, 3935, 16057, 65151); thời gian: 40.103/8.255/1.146 ms (n=200) … 4101.633/351.664 ms (n=3200), và cột `b` của Python là `n^2.946 | n^2.302 | n^2.545`, `n^2.307 | n^1.661`, `n^2.112 | n^1.969`, `n^2.236 | n^2.086`.

---

## 3. Trả lời câu hỏi

| Câu hỏi | Trả lời |
|---|---|
| **1B.1-1** | **Chứng minh số so sánh trung bình khi tìm thấy là $(n+1)/2$.**<br>Gọi mảng là $a$ — một hoán vị của $\{1,2,\dots,n\}$. Vì các phần tử đôi một khác nhau nên khi tìm giá trị $a[i]$ (chỉ số đánh số từ 0), vòng lặp của `linearSearch` dừng **ngay tại** vị trí $i$: nó đọc và so sánh $a[0], a[1], \dots, a[i]$ — tổng cộng $i+1$ phép so sánh khóa (điều kiện `a[j] == x` ở $j=0,1,\dots,i$; phép so sánh thành công ở $j=i$ cũng được đếm vì biến `comps` tăng trước khi kiểm tra). Trung bình trên $n$ khóa:<br>$$\overline{C}=\frac1n\sum_{i=0}^{n-1}(i+1)=\frac1n\cdot\frac{n(n+1)}2=\frac{n+1}2.$$<br>**Đo được trên máy:** tổng 500500 phép so sánh, trung bình 500.500 với $n=1000$, khớp đúng $(n+1)/2 = 500.500$ (dòng "Trung bình" trong file output, `[OK]`).<br>**Lưu ý về quy ước đếm:** dấu $+1$ đến từ chính phép so sánh thành công cuối cùng. Nếu chỉ đếm số *vị trí đã duyệt* thì tổng là $\sum_{i=0}^{n-1} i = n(n-1)/2$ và trung bình là $(n-1)/2$; cộng thêm 1 phép so sánh cho mỗi lần tìm thấy mới ra $(n+1)/2$. Công thức $(n+1)/2$ chỉ đúng với cách đếm của khung (`comps++` trước mỗi lần so sánh khóa). |
| **1B.1-2** | **Nếu xác suất x không có trong mảng là 50% thì số so sánh trung bình là bao nhiêu?**<br>Chia không gian truy vấn thành hai trường hợp rời nhau:<br>• $x$ **không có** (xác suất $1/2$): vòng lặp quét hết $n$ phần tử rồi mới trả về −1 ⇒ **$n$** phép so sánh (đo được: 1000).<br>• $x$ **có** (xác suất $1/2$): trung bình **$(n+1)/2$** phép so sánh theo 1B.1-1.<br>Số phép so sánh trung bình:<br>$$\overline{C}=\frac12\,n+\frac12\cdot\frac{n+1}2=\frac{2n+n+1}{4}=\frac{3n+1}{4}.$$<br>Với $n=1000$: $(3000+1)/4 = \mathbf{750.25}$ phép so sánh trung bình. (Tham chiếu: trường hợp tốt nhất 1, trường hợp xấu nhất 1000 — khoảng cách giữa "tìm thấy" và "không tìm thấy" chính là $n-(n+1)/2 = (n-1)/2 = 499.5$ phép so sánh, đây chính là lý do tỷ lệ thất bại 50% làm chi phí trung bình tăng từ 500.5 lên 750.25.) |
| **1B.2-1** | **Công thức số phép nhân của `powFast` theo số bit và số bit 1 của $e$; kiểm chứng với $e=10^6$.**<br>Đọc đúng khuôn bắt buộc trong khung, mỗi vòng lặp của `while (e > 0)` thực hiện:<br>(i) `res = res * b % m` — **chỉ khi $e$ lẻ** → cộng 1 phép nhân;<br>(ii) `b = b * b % m` — **luôn được thực hiện** → cộng 1 phép nhân;<br>rồi `e = e / 2`.<br>Số vòng lặp bằng số bit của $e$, tức $\mathrm{bit\_length}(e) = \lfloor\log_2 e\rfloor + 1$ (mỗi vòng lặp xoá đi đúng một bit thấp nhất). Số lần nhân có điều kiện bằng số bit 1 của $e$, tức $\mathrm{popcount}(e)$. Suy ra:<br>$$\mathrm{mults}(e)=\mathrm{bit\_length}(e)+\mathrm{popcount}(e).$$<br>**Kiểm chứng:** $10^6 = 11110100001001000000_2$ → 20 bit, 7 bit 1 ⇒ $20+7 = \mathbf{27}$ — đúng bằng giá trị "fast: 27 phep nhan" trong log. Các trường hợp khác: $10 = 1010_2$ → $4+2=6$ (log: 6); $1000 = 1111101000_2$ → $10+6=16$ (log: 16).<br>**Chú ý quy ước:** khung đếm cả phép bình phương "vô ích" ở vòng lặp cuối (khi $e$ đã bằng 1), nên công thức trên là $+1$ so với bản tối ưu $(\mathrm{bit\_length}(e)-1)+\mathrm{popcount}(e)$ (với $e=10^6$ là 26). Nếu ai đó dùng công thức $2\log_2 e$ sẽ ra 40, không khớp với 27 đo được. |
| **1B.2-2** | **Hệ thức truy hồi $T(e)$ và kết luận Big-O.**<br>Một lời gọi của `powFast(b, e, m)` thực hiện hằng số phép toán (tối đa 2 phép nhân) rồi gọi lại với $e' = \lfloor e/2\rfloor$. Do đó hệ thức truy hồi là:<br>$$T(e)=T\!\left(\Big\lfloor\tfrac e2\Big\rfloor\right)+\Theta(1),\qquad T(0)=\Theta(1).$$<br>Đây là hệ truy hồi "chia đôi". **Theo định lý Master:** $a=1$, $b=2$, $f(e)=\Theta(1)$; ta có $e^{\log_b a}=e^0=1$ và $f(e)=\Theta(1)=\Theta(e^0)$ ⇒ **trường hợp 2** ⇒ $\boxed{T(e)=\Theta(\log e)}$.<br>**Mở rộng trực tiếp cho dễ trình bày:** sau $k$ vòng lặp, số mũ còn là $\lfloor e/2^k\rfloor$; vòng lặp dừng khi số mũ bằng 0, tức $k=\lfloor\log_2 e\rfloor+1$ vòng lặp ⇒ $T(e) = (\lfloor\log_2 e\rfloor+1)\cdot\Theta(1)=\Theta(\log e)$. (Bản viết bằng vòng lặp có độ sâu đệ quy tương ứng bằng $\lfloor\log_2 e\rfloor+1$.)<br>**Đối chiếu:** `powNaive` có $T(e)=\Theta(e)$ — đo được 1 000 000 phép nhân với $e=10^6$, so với 27 của `powFast`, tức nhanh hơn $\approx 3.7\cdot 10^4$ lần; bộ nhớ phụ của cả hai là $O(1)$. |
| **1B.3-1** | **Chứng minh (quy nạp) số lời gọi của `fibRec(n)` bằng $2F(n+1)-1$.**<br>Gọi $C(n)$ là số lời gọi hàm `fibRec(n)`, **tính cả lời gọi ban đầu** (biến `calls` tăng ngay đầu hàm). Vì hàm đệ quy thuần gọi `fibRec(n-1)` và `fibRec(n-2)`, ta có:<br>$$C(0)=C(1)=1,\qquad C(n)=1+C(n-1)+C(n-2)\quad(n\ge 2).$$<br>Đặt giả thuyết $C(n)=2F(n+1)-1$ với $F(0)=0, F(1)=1$.<br>• **Cơ sở:** $C(0)=1=2F(1)-1=2\cdot 1-1$ ✓ ; $C(1)=1=2F(2)-1=2\cdot 1-1$ ✓.<br>• **Bước quy nạp:** giả sử đúng với $n-1$ và $n-2$. Khi đó<br>$$C(n)=1+\bigl(2F(n)-1\bigr)+\bigl(2F(n-1)-1\bigr)=2\bigl(F(n)+F(n-1)\bigr)-1=2F(n+1)-1,$$<br>theo định nghĩa truy hồi Fibonacci ($F(n+1)=F(n)+F(n-1)$). Vậy công thức đúng với mọi $n\ge 0$. ∎<br>**Đối chiếu số đo:** $n=10$: $2F(11)-1=2\cdot 89-1=177$ ✓ ; $n=20$: $2F(21)-1=2\cdot 10946-1=21891$ ✓ ; $n=25$: $2F(26)-1=242785$ ✓ ; $n=30$: $2F(31)-1=2\cdot 1346269-1=2\,692\,537$ ✓ ; $n=32$: $2F(33)-1=2\cdot 3524578-1=7\,049\,155$ ✓ — khớp đúng với cột "calls(rec)" trong log. |
| **1B.3-2** | **Tỉ số $T(32)/T(30)$ so với $\varphi^2\approx 2{,}618$ và bậc của `fibRec`.**<br>Đặt $\varphi=\frac{1+\sqrt5}{2}\approx 1{,}6180339887$, khi đó $\varphi^2 = \varphi+1 \approx 2{,}6180339887$.<br>• Từ bản **C++**: $T(30)=2{,}321$ ms, $T(32)=3{,}517$ ms ⇒ $T(32)/T(30)=1{,}515$. Tỷ số này *không* khớp $\varphi^2$ vì ở mức 2–3 ms thời gian đo bị chi phối bởi độ phân giải của đồng hồ và overhead của lần gọi đầu tiên (động của bộ đệm, khởi tạo stack) — đây là nhiễu đo, không phải đặc tính của thuật toán.<br>• Từ bản **Python** (các lần chạy dài hơn nên ổn định hơn): $T(30)=162{,}626$ ms, $T(32)=426{,}306$ ms ⇒ $T(32)/T(30)=2{,}621\approx\varphi^2=2{,}618$ (sai số 0,1%).<br>• Tỷ số **đáng tin cậy nhất** là tỷ số *số lời gọi*, vì mỗi lời gọi có chi phí $O(1)$: $\dfrac{C(32)}{C(30)}=\dfrac{7\,049\,155}{2\,692\,537}=2{,}6180\approx\varphi^2$ (đúng theo $F(n+2)/F(n)\to\varphi^2$).<br>**Kết luận:** hệ thức truy hồi của `fibRec` là $T(n)=2T(n-1)+\Theta(1)$; nghiệm đặc trưng của $x^2=x+1$ là $\varphi$ (và $-\frac1\varphi$), nên $T(n)=\Theta(\varphi^n)$ — **độ phức tạp hàm mũ**. Về mặt số lời gọi, $C(n)=2F(n+1)-1=\Theta(\varphi^n)$, tức thời gian và số lời gọi cùng bậc. Hệ quả thực tế: `fibRec(90)` cần $2F(91)-1 = 9\,320\,093\,220\,751\,060\,617\approx 9{,}32\cdot 10^{18}$ lời gọi — đó chính là lý do file log in cảnh báo "fibRec(90) se chay hang tram nam". |
| **1B.3-3** | **Số lời gọi của bản có nhớ theo $n$.**<br>Đáp án: **$2n-1$** lời gọi (đếm cả những lời gọi *trúng* bộ nhớ, vì `calls++` nằm ở đầu hàm `fibMemoHelper`).<br>**Cơ chế:** lời gọi đầu tiên tính 1. Mỗi trạng thái $k\in\{2,3,\dots,n\}$ được *tính mới* đúng một lần (lần đầu nó chưa có trong `memo`, nên `memo[k] != -1` không đúng và hàm gọi tiếp hai lời gọi: `helper(k-1)` và `helper(k-2)`). Có $n-1$ trạng thái được tính mới ⇒ $2(n-1)$ lời gọi phát sinh, cộng lời gọi ban đầu ⇒ $2(n-1)+1=2n-1$.<br>**Đối chiếu số đo** (cột "calls(memo)"): $n=10\to 19$, $n=20\to 39$, $n=25\to 49$, $n=30\to 59$, $n=32\to 63$ — mọi giá trị đều bằng đúng $2n-1$.<br>**Hệ quả:** số lời gọi là $\Theta(n)$ ⇒ thời gian $\Theta(n)$ với bộ nhớ phụ $O(n)$ (mảng `memo` kích thước $n+1$), so với $\Theta(\varphi^n)$ của đệ quy thuần. Ở $n=32$: 63 lời gọi thay vì 7 049 155, tức nhanh hơn $\approx 1{,}1\cdot 10^5$ lần. Bản lặp `fibIter` còn $O(1)$ bộ nhớ và $O(n)$ thời gian nhưng không cần bảng nhớ. |
| **1B.4-1** | **Vì sao trong `threeSumBinary` chỉ được tìm trong $a[j+1..n-1]$? Nếu tìm trong toàn mảng thì kết quả sai thế nào?**<br>Bài toán yêu cầu đếm các bộ ba **chỉ số** $i<j<k$ (ba phần tử đôi một khác nhau). Sau khi sắp xếp, với mỗi cặp $(i,j)$ ta cần tìm giá trị $\text{target} = -(a[i]+a[j])$; phần tử thứ ba bắt buộc nằm **bên phải** $j$.<br>Nếu tìm trong **toàn mảng**, lần tìm nhị phân có thể dừng ở một chỉ số $k\le j$:<br>• **(a) Dùng lại chính phần tử đã có:** nếu $a[i]+2a[j]=0$ thì $\text{target}=a[j]$ và lần tìm sẽ có thể dừng đúng tại vị trí $j$, tạo ra bộ ba $(i,j,j)$ — dùng lại một phần tử và vi phạm $i<j<k$; tương tự, $\text{target}=a[i]$ sinh ra bộ ba $(i,i,j)$.<br>• **(b) Vi phạm thứ tự chỉ số:** nếu giá trị cần tìm tồn tại ở bên trái $j$ (trường hợp có giá trị trùng), lần tìm trả về $k<j$, bộ ba sinh ra không thỏa $i<j<k$.<br>• **(c) Đếm trùng:** cùng một *giá trị* $v$ có thể khớp với nhiều cặp $(i,j)$ khác nhau, nên cùng một bộ ba **giá trị** bị đếm nhiều lần ⇒ **kết quả lớn hơn số bộ ba thật** (số bộ ba thật đo được lần lượt là 236, 1037, 3935, 16057, 65151).<br>Ngược lại, khi tìm trong $a[j+1..n-1]$ thì: (i) $k>j$ được bảo đảm nên $i<j<k$ đúng; (ii) vì các phần tử **đôi một khác nhau**, trong đoạn $a[j+1..n-1]$ có nhiều nhất *một* vị trí chứa giá trị $\text{target}$, nên mỗi bộ ba hợp lệ được đếm **đúng một lần** (mỗi bộ ba hợp lệ sinh ra đúng một lần khi duyệt cặp $(i,j)$ của nó) — nhờ đó `threeSumBinary` cho kết quả khớp `threeSumTwoPtr` và `threeSumCubic` ở cả 5 kích thước (`[OK]`). |
| **1B.4-2** | **Chứng minh tính đúng của phương pháp hai con trỏ (bất biến vòng lặp).**<br>Sau khi sắp xếp, với $i$ cố định ta xét đoạn $a[i..n-1]$ đã sắp và hai con trỏ $\text{left},\text{right}$ với $i+1\le\text{left}<\text{right}\le n-1$.<br>**Bất biến:** mọi bộ ba hợp lệ có chỉ số đầu là $i$ mà chỉ số giữa nằm **ngoài** $[\text{left},\text{right}]$ thì đã được *đếm* (nếu có) hoặc đã được *loại bỏ hẳn* (không thể tồn tại).<br>• **$S=a[i]+a[\text{left}]+a[\text{right}]<0$:** với mọi $k\in[\text{left},\text{right}]$, $a[k]\le a[\text{right}]$ nên $a[i]+a[\text{left}]+a[k]\le S<0$. Vậy $a[\text{left}]$ **không thể** là phần tử giữa của một bộ ba tổng 0 ⇒ tăng `left` (loại bỏ vĩnh viễn $a[\text{left}]$), bất biến được giữ.<br>• **$S>0$:** với mọi $k\in[\text{left},\text{right}]$, $a[k]\ge a[\text{left}]$ nên $a[i]+a[k]+a[\text{right}]\ge S>0$. Vậy $a[\text{right}]$ **không thể** là phần tử cuối ⇒ giảm `right`.<br>• **$S=0$:** $(i,\text{left},\text{right})$ là một bộ ba hợp lệ nên đếm nó. Đồng thời, vì mọi $k$ thỏa $\text{left}<k<\text{right}$ thỏa $a[\text{left}]<a[k]<a[\text{right}]$ nên $a[i]+a[\text{left}]+a[k]<0$ và $a[i]+a[k]+a[\text{right}]>0$: không còn ứng viên nào khác trong đoạn ⇒ tăng `left` **và** giảm `right` đồng thời (đây cũng chính là lý do các phần tử đôi một khác nhau thì không cần xử lý trùng lặp).<br>**Kết thúc:** vòng lặp dừng khi $\text{left}\ge\text{right}$ — không còn cặp ứng viên nào, theo bất biến mọi bộ ba hợp lệ có chỉ số đầu là $i$ đã được đếm **đúng một lần**. Lặp lại với $i=0,1,\dots,n-3$ (điều kiện `i + 2 < n` trong code) để xét hết các chỉ số đầu có thể có ⇒ **đủ** (tính đầy đủ) và **không thừa** (mỗi bộ ba một lần).<br>**Đối chiếu thực nghiệm:** ba cách cho cùng kết quả 236 / 1037 / 3935 / 16057 / 65151 (`[OK]` ở cả 5 dòng). |
| **1B.4-3** | **Dùng cột $b$ để kiểm chứng ba bậc độ phức tạp; vì sao $b$ đo được không đúng bằng 3 và 2?**<br>Cột $b$ là ước lượng $b=\log_2\bigl(T(2n)/T(n)\bigr)$ của số mũ trong $T(n)\approx c\,n^{b}$. Số đo (C++): bản $O(n^3)$ cho 2.948, 2.989, 3.163; bản $O(n^2\log n)$ cho 2.157, 2.234, 2.375, 2.160; bản $O(n^2)$ cho 1.995, 1.971, 2.148, 2.028 — **đều rất gần** 3, 2 và 2 tương ứng, nên ba bậc độ phức tạp được kiểm chứng. Tuy nhiên $b$ **không** bằng đúng 3 hay 2 vì:<br>1. **Chi phí hằng không tỉ lệ với $n$:** thời gian đo luôn chứa overhead cố định (cấp phát bộ nhớ cho `sort`, phát sinh lỗi cache, chi phí gọi hàm, nhiễu đồng hồ). Ở $n$ nhỏ phần này chiếm tỉ lệ lớn nên đẩy $b$ **xuống** dưới giá trị thật — thấy rõ ở bản $O(n^3)$: $b=2{,}948$ tại $n=400$ rồi tăng lên 2.989 và 3.163 khi $n$ lớn lên.<br>2. **Thừa số $\log n$ của bản $O(n^2\log n)$ không phải hằng:** $T(n)=c\,n^2\log_2 n$ nên $b=2+\log_2\!\dfrac{\log_2(2n)}{\log_2 n}>2$ và giảm dần theo $n$. Kiểm chứng chính xác với dòng $n=400\to800$: $2+\log_2(9{,}644/8{,}644)=2{,}1575$ — **đúng bằng** $b=2{,}157$ đo được. Cùng lý do đó, ở các dòng sau (2.234, 2.375) sai số lớn hơn là do nhiễu đo, không phải do sai thuật toán.<br>3. **Hệ số của vòng lặp trong thuật toán hai con trỏ thay đổi theo dữ liệu:** dù $T(n)=\Theta(n^2)$ đúng, hằng số $c$ (số lần dời con trỏ, tỉ lệ dự đoán nhánh sai, độ trùng cache) biến thiên theo $n$ và theo dữ liệu ⇒ $b=1{,}995;\ 1{,}971;\ 2{,}148;\ 2{,}028$ dao động quanh 2.<br>4. **Quá ít điểm đo:** mỗi $b$ được tính từ *một cặp* hai lần đo liên tiếp nên một dòng nhiễu làm lệch $b$ khá nhiều (ví dụ $n=1600$: $b=3{,}163$ cho bản $O(n^3)$ do 413.159/46.134).<br>5. **Bản $O(n^3)$ bị bỏ dòng ở $n=3200$** (giá trị `-1.000`) nên chỉ có 3 điểm; bản Python chỉ chạy bản $O(n^3)$ tới $n=400$ nên cột $b$ của bản đó cũng thiếu từ $n=800$ trở đi, và các giá trị của Python nhiễu hơn (ví dụ $n^{1{,}661}$ cho bản $O(n^2\log n)$).<br>**Tóm lại:** $b$ là một **ước lượng thực nghiệm**, không phải bằng chứng toán học; nó xác nhận bậc 3, 2 và 2 nhưng chỉ gần đúng vì các lý do trên. |

---

## Ghi chú cuối

- Mã nguồn: `cpp/lab1B_ve_nha.cpp`, `python/lab1B_ve_nha.py`; kết quả chạy: `output/cpp/N25DECE085_Lab1B_output.txt`, `output/python/N25DECE085_Lab1B_output.txt`.
- Cả hai ngôn ngữ dùng chung một bộ sinh LCG trong khung nên **cùng một kết quả đếm**; chỉ cột thời gian (ms) khác nhau do tốc độ máy và hiệu năng ngôn ngữ.
- Không sửa `main()`, không sửa dữ liệu test, không dùng hàm thư viện làm sẵn thay cho phần cài đặt được yêu cầu.
