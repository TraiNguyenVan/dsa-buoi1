// =====================================================================
//  tools/verify_1_1.cpp
//  CHUONG TRINH KIEM CHUNG CAU HOI 1.1-1 (Lab 1A):
//
//    "Vi sao test (1, 0.2, 0.01) cho ket qua sai neu viet if (delta == 0)?
//     Hay in gia tri delta ra de kiem chung."
//
//  Bien dich: g++ -O2 -std=c++17 -Wall -o build/verify_1_1 tools/verify_1_1.cpp
//  Chay:     ./build/verify_1_1
//
//  Voi moi bo (a, b, c) trong 8 test cua Lab 1.1, in ra:
//    - gia tri delta = b*b - 4*a*c voi do chinh xac cao (16 chu so)
//    - ket qua cua so sanh delta == 0   (SAI khi delta khac 0 rat nho)
//    - ket qua cua so sanh |delta| <= EPS (EPS = 1e-9)
//    - hai nghiem theo CONG THUC GOC cua slide: (-b +- sqrt(delta)) / (2*a)
//    - nghiem theo NHANH EPS (|delta| <= 1e-9) -> x = -b / (2*a)
//
//  Ket luan mong doi cho test (1, 0.2, 0.01):
//    delta          = 6.938893903907228e-18
//    delta == 0     -> SAI (false)
//    |delta| <= 1e-9 -> DUNG (true)  -> 1 nghiem x = -0.1
//    cong thuc goc  -> 2 nghiem PHAN BIET (-0.100000001317089 va -0.099999998682911)
//                      => ket qua SAI
// =====================================================================
#include <cmath>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

namespace {

const double EPS = 1e-9;

struct TestCase
{
    double a, b, c;
    const char *note;
};

// 8 test dung nhu trong Lab 1.1
const TestCase TESTS[] = {
    {1, -3, 2, "hai nghiem phan biet"},
    {1, 2, 1, "nghiem kep"},
    {1, 0, 1, "vo nghiem (delta < 0)"},
    {2, -7, 3, "hai nghiem phan biet"},
    {1, 0.2, 0.01, "NGHIEM KEP - truong hop gay loi khi so sanh delta == 0"},
    {0, 2, -4, "a = 0 -> phuong trinh bac nhat"},
    {0, 0, 0, "a = 0, b = 0 -> vo so nghiem"},
    {0, 0, 5, "a = 0, b = 0 -> vo nghiem"}};

// Nhanh EPS: dung |delta| <= EPS -> tra ve so nghiem va cac nghiem
int solveWithEps(double a, double b, double c, double &x1, double &x2)
{
    if (std::fabs(a) < EPS)
    {
        if (std::fabs(b) < EPS)
            return (std::fabs(c) < EPS) ? -1 : 0;
        x1 = x2 = -c / b;
        return 1;
    }
    double delta = b * b - 4 * a * c;
    if (delta < -EPS)
        return 0;
    if (std::fabs(delta) <= EPS)
    {
        x1 = x2 = -b / (2 * a);
        return 1;
    }
    double s = std::sqrt(delta);
    x1 = (-b - s) / (2 * a);
    x2 = (-b + s) / (2 * a);
    if (x1 > x2)
    {
        double t = x1;
        x1 = x2;
        x2 = t;
    }
    return 2;
}

// In mot so thuc theo dang khoa hoc ( dung de thay 6.938893903907228e-18 )
std::string sci(double v, int digits)
{
    std::ostringstream os;
    os << std::scientific << std::setprecision(digits) << v;
    return os.str();
}

// In mot so thuc theo dang thuong ( -0.1 )
std::string num(double v)
{
    std::ostringstream os;
    os << std::fixed << std::setprecision(15) << v;
    std::string s = os.str();
    // bo phan thap phac khong can thiet: -0.100000000000000 -> -0.1
    if (s.find('.') != std::string::npos)
    {
        while (!s.empty() && s.back() == '0')
            s.pop_back();
        if (!s.empty() && s.back() == '.')
            s.pop_back();
    }
    if (s == "-0")
        s = "0";
    return s;
}

} // namespace

int main()
{
    std::cout << "============================================================\n";
    std::cout << " KIEM CHUNG CAU HOI 1.1-1 (Lab 1A)\n";
    std::cout << " Vi sao test (1, 0.2, 0.01) cho ket qua sai neu viet\n";
    std::cout << " if (delta == 0)? In gia tri delta de kiem chung.\n";
    std::cout << "============================================================\n";
    std::cout << " EPS = 1e-9\n\n";

    bool found_002 = false;

    for (size_t i = 0; i < sizeof(TESTS) / sizeof(TESTS[0]); ++i)
    {
        const TestCase &t = TESTS[i];
        std::cout << "--- Test " << (i + 1) << " : a = " << num(t.a)
                  << ", b = " << num(t.b) << ", c = " << num(t.c)
                  << "   (" << t.note << ") ---\n";

        double delta = t.b * t.b - 4 * t.a * t.c;
        bool eqZero = (delta == 0.0);
        bool epsOk = (std::fabs(delta) <= EPS);

        std::cout << "  delta = b*b - 4*a*c              : " << sci(delta, 15) << "\n";
        std::cout << "  delta == 0 ?                    : "
                  << (eqZero ? "DUNG (true)" : "SAI (false)") << "\n";
        std::cout << "  |delta| <= 1e-9 ?               : "
                  << (epsOk ? "DUNG (true)" : "SAI (false)") << "\n";

        // --- Cong thuc goc cua slide: (-b +- sqrt(delta)) / (2*a) ---
        if (t.a == 0.0)
        {
            std::cout << "  Cong thuc goc (-b +- sqrt(d))/(2a): KHONG AP DUNG (a = 0, chia 0)\n";
        }
        else if (delta < 0.0)
        {
            std::cout << "  Cong thuc goc (-b +- sqrt(d))/(2a): KHONG AP DUNG (delta < 0, sqrt(delta) khong co nghia)\n";
        }
        else
        {
            double s = std::sqrt(delta);
            double g1 = (-t.b - s) / (2 * t.a);
            double g2 = (-t.b + s) / (2 * t.a);
            std::cout << "  Cong thuc goc (-b +- sqrt(d))/(2a): x1 = " << num(g1)
                      << ", x2 = " << num(g2) << "\n";
            std::cout << "     -> so nghiem theo cong thuc goc: " << (g1 == g2 ? 1 : 2);
            if (g1 != g2)
                std::cout << " (HAI nghiem PHAN BIET)";
            std::cout << "\n";
        }

        // --- Nhanh EPS: |delta| <= EPS ---
        double e1 = 0.0, e2 = 0.0;
        int cnt = solveWithEps(t.a, t.b, t.c, e1, e2);
        if (cnt > 0)
            std::cout << "  Nhanh EPS (|delta| <= 1e-9)       : count = " << cnt
                      << ", x1 = " << num(e1) << ", x2 = " << num(e2) << "\n";
        else
            std::cout << "  Nhanh EPS (|delta| <= 1e-9)       : count = " << cnt
                      << (cnt == -1 ? " (vo so nghiem)" : " (vo nghiem)") << "\n";
        std::cout << "\n";

        if (t.a == 1.0 && t.b == 0.2 && t.c == 0.01)
        {
            found_002 = true;
            double s = std::sqrt(delta);
            double g1 = (-t.b - s) / (2 * t.a);
            double g2 = (-t.b + s) / (2 * t.a);
            std::cout << "  >> KET LUAN cho test (1, 0.2, 0.01):\n";
            std::cout << "     delta           = " << sci(delta, 15) << " (khac 0, rat nho)\n";
            std::cout << "     delta == 0      -> " << (eqZero ? "DUNG" : "SAI (false)")
                      << "  => nhanh if (delta == 0) bi SAI, chay tiep nhanh delta > 0\n";
            std::cout << "     |delta| <= 1e-9 -> " << (epsOk ? "DUNG (true)" : "SAI (false)")
                      << "  => nhanh dung la 1 nghiem kep\n";
            std::cout << "     cong thuc goc   -> 2 nghiem " << num(g1) << " va " << num(g2)
                      << " (khac nhau) => KET QUA SAI\n";
            std::cout << "     nhanh EPS       -> 1 nghiem x = " << num(e1) << " => KET QUA DUNG\n\n";
        }
    }

    if (!found_002)
        std::cout << "(khong tim thay test (1, 0.2, 0.01))\n";

    std::cout << "============================================================\n";
    std::cout << " Ket luan: khong bao gio dung `delta == 0` khi so sanh so\n";
    std::cout << " thuc. 0.2 khong bieu dien chinh xac trong so thuc dau phay\n";
    std::cout << " -> b*b - 4*a*c = 6.938893903907228e-18 (khac 0) -> phai so\n";
    std::cout << " sanh bang EPS: |delta| <= 1e-9.\n";
    std::cout << "============================================================\n";
    return 0;
}
