# Phiếu báo cáo — Lab 2A (trên lớp)

**Môn học:** Cấu trúc dữ liệu và Giải thuật (INT1306_CLC) — Học viện Công nghệ Bưu chính Viễn thông, Cơ sở TP.HCM
**Bài thực hành:** Buổi 1 — Chương 2 (Sắp xếp và tìm kiếm) · Lab 2A: 5 thuật toán sắp xếp, tìm kiếm nhị phân, bảng băm
**Mã nguồn:** `cpp/lab2A_sap_xep_tim_kiem.cpp` · `python/lab2A_sap_xep_tim_kiem.py`

> Quy ước trích dẫn số liệu: mọi giá trị đo trong báo cáo này được chép **nguyên văn** từ các file log
> `output/cpp/N25DECE085_Lab2A_output.txt` và `output/python/N25DECE085_Lab2A_output.txt` (dấu thập phân theo quy ước
> của log: `92.61` = 92,61 ms). Các ký hiệu toán học dùng LaTeX nội tuyến `$...$`.

---

## 1. Thông tin chung

| Thông tin | |
|---|---|
| Họ tên — MSSV — Lớp | Nguyễn Văn Trãi — N25DECE085 — E25CQCE02-N |
| Bài lab | Lab 2A (trên lớp) — Buổi 1, Chương 2 |
| Ngôn ngữ | C++17 và Python 3.8+ (thực hiện cả hai) |
| Số test [OK] / tổng | **7 / 7** (giống nhau ở bản C++ và bản Python): bài 2.1 có 3 `[OK]` (Selection, Insertion, Bubble trên mảng mẫu `5 2 9 1 5 6`); bài 2.2 có 3 `[OK]` (số phép so sánh quick/merge trên dữ liệu ngẫu nhiên, trên dữ liệu đã sắp, và hàng thời gian với N lớn); bài 2.3a có 1 `[OK]` (`Kiem tra 12 truy van: [OK]`). Bài 2.3b không có nhãn `[OK]` riêng — chương trình in trực tiếp nội dung hai bảng băm và số probe tìm kiếm, tôi đối chiếu tay bên dưới. |
| Các bài đã hoàn thành | 2.1, 2.2, 2.3 |
| Khó khăn gặp phải | (1) Bài 2.1: quy ước đếm `moves` của Insertion — phải đếm **phép dịch `a[j+1] = a[j]`** mà **không** tính lần gán cuối `a[j+1] = key`; nếu tính nhầm thì số moves lệch và không còn bằng số swap của Bubble (245749) nên mất cơ sở để chứng minh quan hệ nghịch thế. (2) Bài 2.2: quick sort với pivot = phần tử cuối **đệ quy sâu ~n** trên mảng đã sắp — bản Python phải giữ `sys.setrecursionlimit(10000)`, bỏ dòng đó sẽ gặp `RecursionError`; bản C++ chỉ bị đệ quy sâu chứ không tràn stack ở n = 1000. (3) Bài 2.3b: phải phân biệt rõ hai cách đếm “probe” — chaining đếm **số phần tử đã xét trong chuỗi** (nên tìm khóa không có vẫn tốn bằng độ dài chuỗi), còn linear probing đếm **số ô đã thăm dò** và dừng khi gặp ô trống; lúc đầu tôi dễ đếm “ô trống cũng là 1 probe” nên ra số khác với mong đợi. |

---

## 2. Kết quả chạy (trích từ file output)

### 2.1. Bài 2.1 — Selection / Insertion / Bubble (giống nhau ở C++ và Python)

**Mảng mẫu `5 2 9 1 5 6` — vết in ra:**

| Thuật toán | Vết (sau mỗi lượt) | comps | moves |
|---|---|---|---|
| Selection | pass 1: `1 2 9 5 5 6` · pass 2: `1 2 9 5 5 6` · pass 3: `1 2 5 9 5 6` · pass 4: `1 2 5 5 9 6` · pass 5: `1 2 5 5 6 9` | **15** | **4** `[OK]` |
| Insertion | pass 1: `2 5 9 1 5 6` · pass 2: `2 5 9 1 5 6` · pass 3: `1 2 5 9 5 6` · pass 4: `1 2 5 5 9 6` · pass 5: `1 2 5 5 6 9` | **9** | **6** `[OK]` |
| Bubble | pass 1: `2 5 1 5 6 9` · pass 2: `2 1 5 5 6 9` · pass 3: `1 2 5 5 6 9` · pass 4: `1 2 5 5 6 9` | **14** | **6** `[OK]` |

**Bảng n = 1000 (comps / moves):**

| Thuật toán | Ngẫu nhiên | Đã sắp tăng | Sắp giảm |
|---|---|---|---|
| Selection | 499500 / 991 | 499500 / **0** | 499500 / 503 |
| Insertion | 246746 / **245749** | **999 / 0** | 499500 / 499497 |
| Bubble | 497420 / **245749** | **999 / 0** | 499500 / 499497 |

### 2.2. Bài 2.2 — Quick sort (Lomuto) vs Merge sort

| Dữ liệu | quick comps | merge comps | Kết quả |
|---|---|---|---|
| Mẫu `5 2 9 1 5 6` | — | — | quick: `1 2 5 5 6 9` · merge: `1 2 5 5 6 9` |
| Ngẫu nhiên n = 1000 | **12116** | **8697** | `[OK]` |
| Đã sắp n = 1000 | **499500** | **5044** | `[OK]` |

**Thời gian với N lớn (ngẫu nhiên):**

| Ngôn ngữ | N | quick (tự viết) | merge (tự viết) | thư viện | Kết quả |
|---|---|---|---|---|---|
| C++17 | 1 000 000 | 92.61 ms | 148.10 ms | `std::sort` 78.35 ms | `[OK]` |
| Python 3 | 200 000 | 407.36 ms | 685.60 ms | `sorted()` 47.93 ms | `[OK]` |

### 2.3. Bài 2.3a — Tìm kiếm nhị phân có vết (mảng `2 5 8 12 16 23 38 56 72 91`)

| Truy vấn | Vết | pos |
|---|---|---|
| x = 23 | step 1: lo=0 hi=9 mid=4 a[mid]=16 · step 2: lo=5 hi=9 mid=7 a[mid]=56 · step 3: lo=5 hi=6 mid=5 a[mid]=23 | 5 (3 bước) |
| x = 91 | step 1: lo=0 hi=9 mid=4 a[mid]=16 · step 2: lo=5 hi=9 mid=7 a[mid]=56 · step 3: lo=8 hi=9 mid=8 a[mid]=72 · step 4: lo=9 hi=9 mid=9 a[mid]=91 | 9 (**4 bước**) |
| x = 4 (không có) | step 1: lo=0 hi=9 mid=4 a[mid]=16 · step 2: lo=0 hi=3 mid=1 a[mid]=5 · step 3: lo=0 hi=0 mid=0 a[mid]=2 | −1 (3 bước) |

`Kiem tra 12 truy van: [OK]` (10 phần tử tìm thấy đúng chỉ số + 2 truy vấn ngoài khoảng đều trả −1).

### 2.4. Bài 2.3b — Bảng băm, m = 11

**Bộ khóa 1: `12 25 35 26 5`**

| Cách | Nội dung bảng | Số probe khi tìm |
|---|---|---|
| Chaining | `[0]` · `[1] -> 12` · `[2] -> 35` · `[3] -> 25` · `[4] -> 26` · `[5] -> 5` · `[6]`…`[10]` trống | 12:1/1 · 25:1/1 · 35:1/1 · 26:1/1 · 5:1/1 · **khóa 23 (không có): 1/6** |
| Linear probing | `[0]_ [1]12 [2]35 [3]25 [4]26 [5]5 [6]_ [7]_ [8]_ [9]_ [10]_` | (cùng hàng trên) |

**Bộ khóa 2: `22 33 44 1 12`**

| Cách | Nội dung bảng | Số probe khi tìm |
|---|---|---|
| Chaining | `[0] -> 44 -> 33 -> 22` · `[1] -> 12 -> 1` · `[2]`…`[10]` trống | 22:3/1 · 33:2/2 · 44:1/3 · 1:2/3 · 12:1/4 · **khóa 23 (không có): 2/5** |
| Linear probing | `[0]22 [1]33 [2]44 [3]1 [4]12 [5]_ [6]_ [7]_ [8]_ [9]_ [10]_` | (cùng hàng trên) |

Đối chiếu tay (theo `h(k) = k mod 11`):

| Khóa | h(k) | Chaining: ô chứa | Linear probing: ô chứa |
|---|---|---|---|
| 12 | 1 | 1 | 1 |
| 25 | 3 | 3 | 3 |
| 35 | 2 | 2 | 2 |
| 26 | 4 | 4 | 4 |
| 5 | 5 | 5 | 5 |
| 22 | 0 | 0 (chuỗi 44→33→22) | 0 |
| 33 | 0 | 0 | 1 (đụng độ → dò tiếp) |
| 44 | 0 | 0 | 2 (đụng độ → dò tiếp) |
| 1 | 1 | 1 (chuỗi 12→1) | 3 (đụng độ → dò tiếp) |
| 12 | 1 | 1 | 4 (đụng độ → dò tiếp) |
| **23 (không có)** | **1** | chuỗi ô 1 = [12, 1] → hết chuỗi → **2 probe** | dò 1→2→3→4→**5 (ô trống)** → **5 probe** |

---

## 3. Trả lời câu hỏi

| Câu hỏi | Trả lời |
|---|---|
| **2.1-1** | **Vì sao Selection có cùng số phép so sánh trên dữ liệu đã sắp và sắp ngược?**<br><br>Selection sort **không có điều kiện dừng sớm**: ở lượt thứ $i$ ($i = 0 \dots n-2$) nó luôn quét **toàn bộ** đoạn chưa được sắp xếp $a[i+1 \dots n-1]$ để tìm vị trí phần tử nhỏ nhất, bất kể đoạn đó đã đúng thứ tự hay chưa. Việc dữ liệu đã sắp hay sắp giảm chỉ ảnh hưởng đến **kết quả** của phép so sánh (so sánh đúng hay sai), **không** ảnh hưởng đến **số lần** so sánh.<br><br>Tổng số phép so sánh là một hằng số cố định:<br>$$T(n) = \sum_{i=0}^{n-2}(n-1-i) = (n-1)+(n-2)+\dots+1 = \frac{n(n-1)}{2}.$$<br>Với $n = 1000$: $\frac{1000\cdot999}{2} = 499\,500$ — đúng bằng giá trị in ra ở **cả ba** cột (ngẫu nhiên / đã sắp tăng / sắp giảm) trong log.<br><br>Điểm duy nhất thay đổi giữa ba cột là số `moves` (số lần swap): 991 (ngẫu nhiên), **0** (đã sắp — vì phần tử nhỏ nhất luôn nằm đúng chỗ nên `minPos == i`, không swap), 503 (sắp giảm). Nói cách khác, Selection sort là **O(n²) ở mọi loại dữ liệu**, không thích nghi với dữ liệu nào. |
| **2.1-2** | **Trên dữ liệu ngẫu nhiên, moves của Insertion bằng đúng số swap của Bubble. Giải thích bằng khái niệm nghịch thế.**<br><br>**Nghịch thế** là cặp chỉ số $(i, j)$ với $i < j$ mà $a[i] > a[j]$ (cặp phần tử nằm sai thứ tự tương đối). Mảng đã sắp ⇔ không còn nghịch thế nào.<br><br>• **Bubble sort**: mỗi lần swap hai phần tử **kề nhau** đang sai thứ tự ($a[j] > a[j+1]$) làm giảm **đúng 1** nghịch thế, và **không** làm phát sinh nghịch thế mới, vì đổi chỗ hai phần tử liền nhau không làm thay đổi thứ tự tương đối của bất kỳ cặp phần tử nào khác. Bubble sort chỉ dừng khi một lượt quét **không có swap nào** — khi đó mảng không còn nghịch thế, tức đã sắp. Suy ra: **số swap = số nghịch thế ban đầu**.<br>• **Insertion sort**: khi chèn phần tử `key` vào đoạn đã sắp, mỗi lần dịch `a[j+1] = a[j]` đẩy một phần tử **lớn hơn `key`** sang bên phải — tức là xoá đúng một nghịch thế (giữa `key` và phần tử bị dịch). Mỗi nghịch thế được xoá đúng một lần, nên **số moves (số phép dịch) = số nghịch thế ban đầu**. Lưu ý quy ước đếm của đề: lần gán cuối cùng `a[j+1] = key` là thao tác “đặt vào chỗ” chứ không phải phép dịch qua một nghịch thế, nên **không** được tính vào `moves`.<br><br>**Kiểm chứng trên log:** với dữ liệu ngẫu nhiên n = 1000, `moves` của Insertion = **245749** và số swap của Bubble = **245749** — bằng nhau chính xác, đúng như lập luận trên. (Con số này gần với kỳ vọng trung bình $\frac{n(n-1)}{4} = 249\,750$ cho dữ liệu ngẫu nhiên phân phối đều.)<br><br>*Ghi chú:* hai thuật toán khác nhau ở cột `comps` (Insertion 246746 so với Bubble 497420) vì Bubble so sánh **mọi** cặp phần tử kề nhau (kể cả cặp không sai thứ tự), còn Insertion chỉ so sánh trong lúc đang dịch (mỗi phần tử dịch qua bao nhiêu phần tử lớn hơn nó thì bấy nhiêu phép so sánh, cộng 1 phép so sánh kết thúc). |
| **2.1-3** | **Thuật toán nào là *thích nghi* (adaptive)? Dẫn chứng bằng cột “đã sắp tăng”.**<br><br>**Thuật toán thích nghi** là thuật toán mà thời gian chạy **thích nghi theo dữ liệu đầu vào** (nhanh hơn khi dữ liệu đã gần trạng thái sắp xếp). Ở đây là **Insertion sort** và **Bubble sort** (bản có cờ `swapped`).<br><br>**Dẫn chứng từ cột “đã sắp tăng” (n = 1000):**<br>• Insertion: **999 so sánh / 0 moves** — mỗi phần tử chỉ cần đúng 1 phép so sánh `a[j] <= key` để biết nó đã nằm đúng chỗ, nên vòng `while` dừng ngay, không dịch phần tử nào. Tổng 999 = n−1 → **O(n)**.<br>• Bubble: **999 so sánh / 0 moves** — chỉ cần **một lượt** quét (999 phép so sánh `a[j] > a[j+1]`), không có swap nào nên cờ `swapped` = false và vòng ngoài thoát ngay. → **O(n)**.<br>• Selection: **499500 so sánh / 0 moves** — vẫn phải quét hết mọi đoạn chưa sắp xếp, **không** thích nghi, vẫn **O(n²)**.<br><br>Đối chiếu với cột ngẫu nhiên: Insertion 246746/245749 và Bubble 497420/245749 — cùng bậc O(n²) khi dữ liệu ngẫu nhiên, nhưng khi dữ liệu đã sắp chúng chỉ tốn O(n). Tổng quát, thời gian của hai thuật toán này xấp xỉ $T \approx n + (\text{số nghịch thế})$ nên phụ thuộc trực tiếp vào “mức độ đã sắp” của dữ liệu — đó chính là nghĩa của *adaptive*. |
| **2.1-4** | **Khi nào nên chọn Selection sort dù nó chậm?**<br><br>Selection sort vẫn được chọn trong các tình huống sau:<br><br>**1. Khi chi phí di chuyển phần tử đắt hơn nhiều so với chi phí so sánh** (bản ghi lớn, dữ liệu nằm trên băng từ / đĩa, mỗi lần ghi đĩa tốn hàng trăm lần một lần so sánh trong RAM). Selection thực hiện **tối đa n−1 = 999 lần swap** (mỗi lượt nhiều nhất 1 swap), trong khi Insertion dịch tới $\frac{n(n-1)}{2}$ phần tử và Bubble cũng swap tới cỡ đó. Đo được trên dữ liệu ngẫu nhiên n = 1000: Selection **991 moves** so với Insertion/Bubble **245749 moves** — Selection di chuyển **ít hơn ~248 lần**.<br><br>**2. Khi n nhỏ**: hằng số của O(n²) rất nhỏ nên thời gian tuyệt đối không đáng kể; vòng trong của Selection hầu như không đổi vị trí của `minPos` (nhánh `a[j] < a[minPos]` hiếm khi đúng nên dễ dự đoán) và nó không dịch phần tử nào → rất thân thiện cache. Với vài trăm phần tử, lựa chọn giữa ba thuật toán gần như không khác biệt về tốc độ, và Selection được chọn vì đơn giản, không cần bộ nhớ phụ.<br><br>**3. Khi chỉ có O(1) bộ nhớ phụ**: Selection là thuật toán **tại chỗ** (in-place), chỉ dùng vài biến; ngược lại Merge sort cần mảng phụ O(n) và Quick sort cần ngăn xếp đệ quy O(log n).<br><br>**4. Khi dữ liệu gần như đã sắp** (hoặc khi cần **ít lần ghi** hơn là ít lần so sánh): đo được Selection chỉ **0 moves** trên dữ liệu đã sắp và **503 moves** trên dữ liệu sắp giảm, trong khi Insertion/Bubble phải dịch tới **499497** phần tử.<br><br>**Đổi lại phải chấp nhận**: Selection sort **không ổn định** (not stable) và số phép so sánh luôn là $n(n-1)/2$ bất kể dữ liệu — nên không dùng khi dữ liệu lớn và ngẫu nhiên, và không dùng khi cần giữ thứ tự tương đối của các khóa bằng nhau. |
| **2.2-1** | **Vì sao quick sort trên mảng đã sắp cần đúng n(n−1)/2 = 499 500 phép so sánh? Viết hệ thức truy hồi.**<br><br>Trong bản cài đặt, **pivot = phần tử cuối** (`a[hi]`). Trên mảng **tăng dần**, `a[hi]` chính là phần tử lớn nhất ⇒ trong `partitionLomuto`, mọi phép so sánh `a[j] <= pivot` đều đúng, biến `i` chạy tới `hi−1`, và pivot cuối cùng được đổi vào đúng chỗ `hi`. Kết quả: **đoạn còn lại để sắp xếp là `[lo .. hi−1]` gồm đúng n−1 phần tử** — trường hợp xấu nhất (pivot luôn rơi vào đúng một đầu).<br><br>**Hệ thức truy hồi:**<br>$$T(n) = T(n-1) + (n-1), \qquad T(1) = 0,$$<br>trong đó $(n-1)$ là chi phí của một lượt phân hoạch (vòng `for (j = lo; j < hi; ++j)` chạy n−1 lần, mỗi lần một phép so sánh `a[j] <= pivot`).<br><br>**Giải:** $T(n) = \sum_{k=2}^{n}(k-1) = \frac{n(n-1)}{2}.$ Với $n = 1000$: $T(1000) = \frac{1000\cdot999}{2} = 499\,500$ — **đúng bằng** giá trị in ra trong log (`da sap n=1000: quick comps = 499500`) và bằng đúng số so sánh của Selection ở bài 2.1.<br><br>Hệ quả: quick sort với pivot cuối chạy **O(n²)** khi dữ liệu đã có thứ tự (đây chính là trường hợp xấu nhất của nó), còn trên dữ liệu ngẫu nhiên chỉ tốn **12116** phép so sánh cho cùng n = 1000 (khoảng $2n\ln n$), tức nhanh hơn ~41 lần. |
| **2.2-2** | **Merge sort trên mảng đã sắp chỉ cần 5044 phép so sánh, ít hơn trên mảng ngẫu nhiên. Vì sao?**<br><br>Số phép so sánh của Merge sort phụ thuộc **chỉ vào độ dài** của hai đoạn được trộn, **không** phụ thuộc vào giá trị của chúng. Xét lượt trộn đoạn trái độ dài $p$ và đoạn phải độ dài $q$ (tổng $p+q = L$):<br>• Nếu hai đoạn **xen kẽ nhau**, mỗi phép so sánh chỉ lấy được 1 phần tử và phải so sánh tới phần tử cuối cùng để biết đoạn nào cạn trước → **$p+q-1$** phép so sánh.<br>• Nếu **một đoạn cạn trước**, chỉ cần so sánh tới khi đoạn đó hết; các phần tử còn lại của đoạn kia được chép thẳng, không tốn phép so sánh nào → **đúng $p$ phép so sánh** (với đoạn trái cạn trước).<br><br>Trên **mảng đã sắp tăng**, mọi phần tử của đoạn trái đều $\le$ mọi phần tử của đoạn phải ⇒ **đoạn trái luôn cạn trước** ⇒ mỗi lượt trộn tốn đúng $p = \lceil L/2\rceil$ phép so sánh ($L$ = độ dài đoạn, do `mid = lo + (hi-lo)/2` nên đoạn trái có $\lceil L/2\rceil$ phần tử).<br><br>Tổng số phép so sánh = tổng trên tất cả các lần trộn của cây đệ quy = **5044** với n = 1000 — đúng bằng giá trị đo trong log. Xấp xỉ: mỗi mức của cây có tổng $\frac{n}{2}$ phép so sánh và cây có $\lceil\log_2 1000\rceil = 10$ mức nên $\frac{n}{2}\cdot\lceil\log_2 n\rceil = 500 \times 10 = 5000$; con số 5044 cao hơn một chút vì 1000 không phải lũy thừa của 2 nên các lần chia không cân bằng tuyệt đối (phần dư luôn được làm tròn lên ở đoạn trái).<br><br>Trên **mảng ngẫu nhiên**, hai đoạn xen kẽ nhau nên mỗi lượt trộn tốn $p+q-1$ → tổng **8697** phép so sánh, **lớn hơn** trường hợp đã sắp. Nói cách khác “một đoạn cạn trước” là kịch bản **rẻ nhất** có thể của một lượt trộn, nên dữ liệu đã sắp là trường hợp thuận lợi cho Merge sort (dù Merge sort vẫn là **O(n log n)** ở cả hai loại dữ liệu). |
| **2.2-3** | **Ghi thời gian ba thuật toán với N lớn. Vì sao std::sort / sorted() nhanh hơn bản tự viết?**<br><br>**Số liệu đo được (từ log):**<br>• **C++17, N = 1 000 000** (ngẫu nhiên): quick **92.61 ms** — merge **148.10 ms** — `std::sort` **78.35 ms** (`[OK]`).<br>• **Python 3, N = 200 000** (ngẫu nhiên): quick **407.36 ms** — merge **685.60 ms** — `sorted()` **47.93 ms** (`[OK]`).<br><br>**Vì sao `std::sort` nhanh hơn bản quick/merge tự viết (C++)?**<br>1. `std::sort` là **introsort**: quicksort (chọn pivot kiểu median-of-3) nhưng **tự chuyển sang heapsort** khi độ sâu đệ quy vượt quá $2\log_2 n$ (bảo đảm O(n log n) kể cả trường hợp xấu) và dùng **insertion sort** cho các đoạn nhỏ (khoảng ≤ 16 phần tử) — đây là nơi phần lớn thời gian thực tế được tiêu, và insertion sort rất hiệu quả trên đoạn nhỏ.<br>2. `std::sort` là **tại chỗ (in-place)**: phân hoạch tại chỗ, **không cấp phát mảng phụ**, không có đoạn ghi/đọc lại dữ liệu; trong khi `mergeSort` của tôi **cấp phát một `vector<int>` mới cho mỗi lần trộn** (n−1 lần cấp phát) rồi chép dữ liệu **3 lượt** (đọc 2 mảng nguồn → ghi mảng tạm → chép ngược về mảng đích) ⇒ tổng cử động bộ nhớ ~3n, bộ nhớ phụ **O(n)** và kém thân thiện cache. Đây chính là lý do merge (148.10 ms) chậm hơn quick tự viết (92.61 ms) dù cùng lớp O(n log n).<br>3. Bản tự viết có thêm chi phí của bộ đếm `comps`/`moves` cộng thêm vào mỗi vòng lặp.<br><br>**Vì sao `sorted()` của Python nhanh hơn bản Python tự viết?**<br>• `sorted()` (và `list.sort()`) của CPython là **Timsort viết bằng C**, không phải bytecode Python — nên nó chạy ở tốc độ của mã máy, trong khi quick/merge của tôi chạy trong thông dịch viên (mỗi phép toán số học và mỗi lần gán danh sách đều tốn thời gian hơn hàng trăm lần).<br>• Timsort còn tận dụng được tính chất “đã gần sắp” của dữ liệu (phát hiện và trộn các đoạn tăng dần) và dùng insertion sort cho các đoạn nhỏ.<br>• Đo được: `sorted()` nhanh hơn quick sort tự viết khoảng **407.36 / 47.93 ≈ 8,5 lần** và nhanh hơn merge sort tự viết khoảng **685.60 / 47.93 ≈ 14,3 lần**.<br><br>**Bối cảnh liên ngôn ngữ:** Phụ lục B của đề ghi nhận “vòng lặp lồng nhau trong Python chậm hơn C++ ~50 lần”. Ở bài 1.3, cùng thuật toán A trên cùng kích thước n = 8000 mất **12.5530 ms (C++)** so với **1672.4756 ms (Python)** → tỉ lệ đo thực tế ≈ **133 lần**. Vì vậy bản Python của lab này chỉ chạy với N = 200 000 thay vì 1 000 000. |
| **2.3-1** | **Tìm kiếm nhị phân trên mảng 10 phần tử cần tối đa bao nhiêu bước? So với công thức ⌊log2 n⌋ + 1.**<br><br>Ở mỗi bước, tìm kiếm nhị phân loại bỏ **khoảng một nửa** khoảng đang tìm: sau $k$ bước, kích thước khoảng còn lại không vượt quá $\lfloor n/2^k \rfloor$. Vì vậy số bước **tối đa** là:<br>$$k_{max} = \lfloor \log_2 n \rfloor + 1.$$<br>Với $n = 10$: $\log_2 10 \approx 3.3219$ nên $\lfloor \log_2 10\rfloor = 3$ và $k_{max} = 3 + 1 = \mathbf{4}$.<br><br>**Đối chiếu với vết trong log** (mảng `2 5 8 12 16 23 38 56 72 91`): truy vấn **x = 91** đi đúng **4 bước** — step 1: lo=0 hi=9 mid=4 (a[4]=16) → lo=5; step 2: lo=5 hi=9 mid=7 (a[7]=56) → lo=8; step 3: lo=8 hi=9 mid=8 (a[8]=72) → lo=9; step 4: lo=9 hi=9 mid=9 (a[9]=91) → tìm thấy. Đây chính là trường hợp xấu nhất và nó khớp đúng công thức: **4 bước**. Các truy vấn dễ hơn dùng ít bước hơn (x = 23: 3 bước; x = 4 không có: 3 bước).<br><br>Nói chung: đây là số bước **tối đa**, không phải số bước trung bình; nhị phân tìm trên mảng đã sắp có $O(\log n)$ phép so sánh cho mọi vị trí. |
| **2.3-2** | **Bộ khóa thứ nhất có đụng độ không? Tính hệ số tải α.**<br><br>Bộ khóa thứ nhất là $\{12, 25, 35, 26, 5\}$, $m = 11$, hàm băm $h(k) = k \bmod 11$:<br>$$h(12)=1,\quad h(25)=3,\quad h(35)=2,\quad h(26)=4,\quad h(5)=5.$$<br>Năm khóa rơi vào **năm bucket khác nhau** (1, 2, 3, 4, 5) ⇒ **KHÔNG có đụng độ nào**: không bucket nào chứa từ 2 khóa trở lên. Điều này được xác nhận trong log: chaining in ra `[1] -> 12`, `[2] -> 35`, `[3] -> 25`, `[4] -> 26`, `[5] -> 5` (mỗi chuỗi đúng 1 phần tử) và linear probing in ra `[1]12 [2]35 [3]25 [4]26 [5]5` (mỗi khóa nằm đúng bucket của nó, không phải dò thêm ô nào). Hệ quả: mỗi khóa đều tìm thấy sau **đúng 1 probe** (đo được: `12:1/1 25:1/1 35:1/1 26:1/1 5:1/1`).<br><br>**Hệ số tải:** $\alpha = \frac{n}{m} = \frac{5}{11} \approx 0{,}4545$ (bảng còn 6 ô trống, $\alpha < 1$). Với $\alpha$ nhỏ như vậy thì cả chaining lẫn linear probing đều có số probe trung bình rất nhỏ (với tìm kiếm **thành công**: chaining $\approx 1+\alpha$, linear probing $\approx \tfrac{1}{2}\left(1 + \frac{1}{1-\alpha}\right)$). |
| **2.3-3** | **Với bộ khóa thứ hai, tìm khóa 23 (không có) mất bao nhiêu probe ở mỗi cách? Giải thích hiện tượng gom cụm sơ cấp (primary clustering).**<br><br>Bộ khóa thứ hai: $\{22, 33, 44, 1, 12\}$, $m = 11$.<br>$h(22)=h(33)=h(44)=0$ (vì 22, 33, 44 là bội của 11) và $h(1)=h(12)=1$.<br><br>**• Chaining — 2 probe.** Bảng: ô 0 là `44 -> 33 -> 22` (vì chèn **vào đầu** danh sách, khóa sau nằm trước), ô 1 là `12 -> 1`. Tìm khóa 23: $h(23) = 23 \bmod 11 = 1$ → phải duyệt **toàn bộ** chuỗi ở ô 1 gồm 2 phần tử `[12, 1]`, không thấy 23 ⇒ **2 probe** (đúng với log: `khoa 23 (khong co): 2/5`). Số probe ở chaining bằng độ dài chuỗi (tối đa $\alpha$), không phụ thuộc vị trí trong bảng.<br><br>**• Linear probing — 5 probe.** Bảng sau khi chèn lần lượt: `[0]22 [1]33 [2]44 [3]1 [4]12 [5]_ [6]_ ... [10]_`. Tìm 23: bắt đầu từ ô $h(23)=1$, dò lần lượt theo $(i+1) \bmod m$: ô 1 (33) → ô 2 (44) → ô 3 (1) → ô 4 (12) → ô **5** (trống) ⇒ **dừng** ⇒ **5 probe** (đúng với log: `2/5`).<br><br>**Hiện tượng gom cụm sơ cấp (primary clustering).** Linear probing giải quyết đụng độ bằng cách đặt khóa vào **ô trống kế tiếp**; hậu quả là các khóa tích tụ thành **những đoạn ô liên tiếp đã bị chiếm**. Ở bảng trên, 22, 33, 44, 1, 12 chiếm liên tiếp các ô 0, 1, 2, 3, 4 — tức là một cụm dài 5 ô. Bất kỳ khóa nào có $h(k) \in [0,4]$ cũng phải quét **cả cụm** này mới gặp được ô trống đầu tiên ở ô 5: vì vậy tìm 23 tốn 5 probe, và tìm 12 (ở ô 4) cũng tốn 4 probe, tìm 1 tốn 3 probe, tìm 44 tốn 3 probe… (đúng như log: `22:3/1 33:2/2 44:1/3 1:2/3 12:1/4`).<br><br>Hệ quả định lượng: với linear probing, số probe trung bình cho tìm kiếm **không thành công** (khóa vắng mặt — đúng trường hợp khóa 23 ở đây) là $\tfrac{1}{2}\left(1 + \frac{1}{(1-\alpha)^2}\right)$, tức **cỡ $1/(1-\alpha)^2$**; với tìm kiếm thành công là $\tfrac{1}{2}\left(1 + \frac{1}{1-\alpha}\right)$. Trong khi đó chaining chỉ cần duyệt chuỗi: kỳ vọng $\approx \alpha$ (không thành công) và $1+\alpha$ (thành công), **không** phụ thuộc vào vị trí của khóa trong cụm. Càng gần $\alpha = 1$ thì linear probing càng tệ. Ngoài ra, khi **xoá** một ô giữa cụm mà không dùng tombstone, chuỗi thăm dò bị **cắt đứt** và một khóa còn nằm trong bảng sẽ không tìm được nữa — đây là điểm yếu cố hữu của open addressing so với chaining, vốn giữ các khóa đụng độ trong danh sách liên kết ngay tại bucket của chúng và không bị hiện tượng gom cụm. (Bổ sung: ở bộ khóa thứ nhất — không có đụng độ — các ô 1..5 cũng tạo thành một cụm liên tiếp, nên tìm 23 ở linear probing tốn **6 probe** (ô 1→2→3→4→5→6 trống) trong khi chaining chỉ tốn 1 — cùng lý do.) |
| **2.3-4** | **Vì sao nên chọn m là số nguyên tố?**<br><br>**(i) Với $h(k) = k \bmod m$ — phân bố các phần dư đều và tránh đụng độ “hệ thống”.**<br>• Nếu $m$ là **lũy thừa của 2** (m = 2^r) thì $k \bmod 2^r$ chỉ dùng **r bit thấp nhất** của khóa: mọi khóa có cùng r bit thấp sẽ rơi vào cùng một bucket (ví dụ 1, 1+m, 1+2m, … với m = 2^r đều cho cùng phần dư 1) — đây là dạng đụng độ có hệ thống, không phải ngẫu nhiên.<br>• Nếu $m$ là **số nguyên tố**, các số 0, 1, …, m−1 có **m đằng dư khác nhau**; với m > (giá trị khóa lớn nhất) thì mỗi khóa có một bucket riêng → bảng được phân bố đều, không có nhóm khóa nào “dính” vào nhau.<br>• Số nguyên tố cũng loại bỏ nguy cơ **ước chung** giữa m và các tham số của hàm băm: ví dụ với dạng $h(k) = (a\cdot k) \bmod m$, nếu $\gcd(a,m) > 1$ thì $h$ không còn là hàm nhận dạng trên $\{0,\dots,m-1\}$ ($a\cdot k \bmod m$ chỉ nhận giá trị trong một tập con có kích thước $m/\gcd(a,m)$) → mọi bucket thuộc tập con đó đều bị “chết”. Với $m$ nguyên tố và $1 \le a < m$ thì $\gcd(a,m)=1$ nên điều này không xảy ra.<br><br>**(ii) Với các phương pháp thăm dò khác (đặc biệt băm kép — double hashing: $h(k) = (h_1(k) + i\cdot h_2(k)) \bmod m$) — bảo đảm chuỗi thăm dò duyệt hết bảng.**<br>Chuỗi thăm dò chỉ duyệt được **cả m ô** khi $\gcd(h_2(k), m) = 1$. Nếu $m$ là số nguyên tố thì mọi bước nhảy $h_2(k) \in [1, m-1]$ đều **nguyên tố cùng m** (trừ khi $h_2(k) \equiv 0 \bmod m$) ⇒ chuỗi thăm dò là một **hoán vị** của 0…m−1, không bao giờ rơi vào chu kỳ con ⇒ **không bao giờ bị “mất” một ô** và không có hiện tượng gom cụm sơ cấp. Nếu $m$ là lũy thừa của 2 thì ngược lại rất dễ xảy ra $\gcd(h_2(k),m) = 2$ chẳng hạn → chỉ duyệt được nửa bảng.<br>(Với linear probing dùng bước nhảy 1 thì $\gcd(1,m)=1$ luôn nên vấn đề này không xảy ra, nhưng vẫn phải chịu hiện tượng gom cụm sơ cấp như ở câu 2.3-3.)<br><br>**Ngoài ra**, khi cần mở rộng bảng (rehash) ta cũng chọn $m'$ là **số nguyên tố** gần $2m$ để giữ nguyên các tính chất phân tích trên. |

---

## 4. Ghi chú thêm

- Bộ sinh LCG dùng chung cho cả C++ và Python (`seed = 2026` cho dữ liệu n = 1000, `seed = 99` cho dữ liệu N lớn) nên **hai bản sinh ra cùng một dữ liệu và cho kết quả đếm giống hệt nhau**; chỉ cột thời gian (ms) là khác nhau giữa hai ngôn ngữ (và kích thước N của phép đo thời gian cũng khác: 1 000 000 ở C++, 200 000 ở Python).
- Quy ước đếm đã tuân thủ đúng đặc tả: `comps` chỉ tính phép so sánh **khóa** ở đúng dòng `(*)`; `moves` tính lần **swap** (Selection, Bubble) hoặc lần **dịch phần tử** `a[j+1] = a[j]` (Insertion); ở Bubble, cờ `swapped` cho phép dừng sớm; ở Insertion, phép so sánh chỉ được đếm khi `j >= 0`.
- Trong `mergeRuns`, khi hai phần tử **bằng nhau** thì lấy phần tử **bên trái** (`a[left] <= a[right]`), đúng như slide — điều này giữ tính ổn định của Merge sort.
