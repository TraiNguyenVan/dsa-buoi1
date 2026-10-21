# =====================================================================
#  Makefile - Buoi 1 (Chuong 1 & 2) - INT1306_CLC - PTIT
#  Sinh vien: Nguyen Van Trai - MSSV N25DECE085 - Lop E25CQCE02-N
#
#  Bien dich (dung dung flags trong tai lieu):
#     g++ -O2 -std=c++17 -Wall -o <out> <src>
#
#  Muc tieu:
#     make all      -> bien dich 4 bai C++ vao thu muc build/
#     make run      -> bien dich + chay ca 8 chuong trinh (4 C++ + 4 Python)
#     make test     -> bien dich + chay python3 tools/check_targets.py
#     make output   -> luu 8 file ket qua chay vao output/cpp va output/python
#     make docs     -> sinh 5 file .docx (Word) tu 4 file .md
#     make package  -> tao 2 file zip nop bai ve nha vao dist/
#     make clean    -> xoa build/ va dist/ (giu nguyen output/ da commit)
#     make clean-output -> xoa cac file ket qua chay trong output/
# =====================================================================

CXX      := g++
CXXFLAGS := -O2 -std=c++17 -Wall
PYTHON   ?= python3

# ---- Thu muc --------------------------------------------------------
BUILD_DIR := build
DIST_DIR  := dist
OUT_DIR   := output
CPP_DIR   := cpp
PY_DIR    := python
TOOLS_DIR := tools

# ---- Thong tin sinh vien / ten file theo 0.4 ------------------------
MSSV := N25DECE085
NAME := NguyenVanTrai

# ---- Cac bai lab ----------------------------------------------------
#  <ten file khong duoi>  <ten nhanh dung trong ten file output/zip>
LAB_1A := lab1A_do_phuc_tap
LAB_1B := lab1B_ve_nha
LAB_2A := lab2A_sap_xep_tim_kiem
LAB_2B := lab2B_ve_nha

CPP_BINS := $(BUILD_DIR)/$(LAB_1A) $(BUILD_DIR)/$(LAB_1B) $(BUILD_DIR)/$(LAB_2A) $(BUILD_DIR)/$(LAB_2B)
CPP_OBJS := $(BUILD_DIR)/$(LAB_1A).o $(BUILD_DIR)/$(LAB_1B).o $(BUILD_DIR)/$(LAB_2A).o $(BUILD_DIR)/$(LAB_2B).o

# File ket qua chay (8 file)
OUT_CPP_1A := $(OUT_DIR)/cpp/$(MSSV)_Lab1A_output.txt
OUT_CPP_1B := $(OUT_DIR)/cpp/$(MSSV)_Lab1B_output.txt
OUT_CPP_2A := $(OUT_DIR)/cpp/$(MSSV)_Lab2A_output.txt
OUT_CPP_2B := $(OUT_DIR)/cpp/$(MSSV)_Lab2B_output.txt
OUT_PY_1A  := $(OUT_DIR)/python/$(MSSV)_Lab1A_output.txt
OUT_PY_1B  := $(OUT_DIR)/python/$(MSSV)_Lab1B_output.txt
OUT_PY_2A  := $(OUT_DIR)/python/$(MSSV)_Lab2A_output.txt
OUT_PY_2B  := $(OUT_DIR)/python/$(MSSV)_Lab2B_output.txt
OUT_LOGS := $(OUT_CPP_1A) $(OUT_CPP_1B) $(OUT_CPP_2A) $(OUT_CPP_2B) \
            $(OUT_PY_1A)  $(OUT_PY_1B)  $(OUT_PY_2A)  $(OUT_PY_2B)

.PHONY: all run test output package clean clean-output clean-docs docs verify help

# =====================================================================
#  all - bien dich ca 4 bai C++ vao build/ (KHONG bien dich vao cpp/)
# =====================================================================
all: $(CPP_BINS)

$(BUILD_DIR):
	@mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/$(LAB_1A): $(CPP_DIR)/$(LAB_1A).cpp | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -o $@ $<

$(BUILD_DIR)/$(LAB_1B): $(CPP_DIR)/$(LAB_1B).cpp | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -o $@ $<

$(BUILD_DIR)/$(LAB_2A): $(CPP_DIR)/$(LAB_2A).cpp | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -o $@ $<

$(BUILD_DIR)/$(LAB_2B): $(CPP_DIR)/$(LAB_2B).cpp | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -o $@ $<

# =====================================================================
#  verify - bien dich chuong trinh kiem chung cau hoi 1.1-1
#  (g++ -O2 -std=c++17 -Wall -o build/verify_1_1 tools/verify_1_1.cpp)
# =====================================================================
verify: $(BUILD_DIR)/verify_1_1

$(BUILD_DIR)/verify_1_1: $(TOOLS_DIR)/verify_1_1.cpp | $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -o $@ $<

# =====================================================================
#  run - bien dich roi chay ca 8 chuong trinh (4 C++ + 4 Python)
# =====================================================================
run: all
	@echo "===== C++ : Lab 1A ====="; $(BUILD_DIR)/$(LAB_1A)
	@echo; echo "===== C++ : Lab 1B ====="; $(BUILD_DIR)/$(LAB_1B)
	@echo; echo "===== C++ : Lab 2A ====="; $(BUILD_DIR)/$(LAB_2A)
	@echo; echo "===== C++ : Lab 2B ====="; $(BUILD_DIR)/$(LAB_2B)
	@echo; echo "===== Python : Lab 1A ====="; $(PYTHON) $(PY_DIR)/$(LAB_1A).py
	@echo; echo "===== Python : Lab 1B ====="; $(PYTHON) $(PY_DIR)/$(LAB_1B).py
	@echo; echo "===== Python : Lab 2A ====="; $(PYTHON) $(PY_DIR)/$(LAB_2A).py
	@echo; echo "===== Python : Lab 2B ====="; $(PYTHON) $(PY_DIR)/$(LAB_2B).py

# =====================================================================
#  test - bien dich + chay bo kiem tra "KET QUA CAN DAT"
# =====================================================================
test: all
	$(PYTHON) $(TOOLS_DIR)/check_targets.py

# =====================================================================
#  output - luu 8 file ket qua chay theo 0.4 (LUON LUON chay lai 8
#  chuong trinh, khong dung quy tac phu thuoc timestamp: file log la
#  mot artefact nop bai, phai la mot lan chup moi nhat cua ca 8 chay)
#     output/cpp/N25DECE085_LabXX_output.txt
#     output/python/N25DECE085_LabXX_output.txt
# =====================================================================
output: all
	@mkdir -p $(OUT_DIR)/cpp $(OUT_DIR)/python
	@echo ">>> Chay 4 bai C++ -> $(OUT_DIR)/cpp/"
	@$(BUILD_DIR)/$(LAB_1A) > $(OUT_CPP_1A)
	@$(BUILD_DIR)/$(LAB_1B) > $(OUT_CPP_1B)
	@$(BUILD_DIR)/$(LAB_2A) > $(OUT_CPP_2A)
	@$(BUILD_DIR)/$(LAB_2B) > $(OUT_CPP_2B)
	@echo ">>> Chay 4 bai Python -> $(OUT_DIR)/python/"
	@$(PYTHON) $(PY_DIR)/$(LAB_1A).py > $(OUT_PY_1A)
	@$(PYTHON) $(PY_DIR)/$(LAB_1B).py > $(OUT_PY_1B)
	@$(PYTHON) $(PY_DIR)/$(LAB_2A).py > $(OUT_PY_2A)
	@$(PYTHON) $(PY_DIR)/$(LAB_2B).py > $(OUT_PY_2B)
	@echo ">>> Da tao 8 file ket qua chay:"
	@ls -l $(OUT_LOGS)

# =====================================================================
#  package - tao 2 file zip nop bai ve nha theo 0.4
#     dist/N25DECE085_NguyenVanTrai_Lab1B.zip
#     dist/N25DECE085_NguyenVanTrai_Lab2B.zip
#     (moi zip gom: ma nguon cpp/ + python/, file ket qua chay C++ va Python,
#      va phieu bao cao PHIEU_BAO_CAO_LabXX.md + PHIEU_BAO_CAO_LabXX.docx
#      neu da co)
# =====================================================================
#  KHONG phu thuoc vao `output`: dung chinh cac file ket qua da commit,
#  neu khong thi zip se khac voi file trong output/ da nop.
package: all
	@mkdir -p $(DIST_DIR)
	@for f in $(OUT_LOGS); do \
	  if [ ! -f "$$f" ]; then \
	    echo "  ! THIEU file ket qua chay: $$f"; \
	    echo "    Hay chay 'make output' truoc khi dong goi."; exit 1; fi; \
	done
	@for pair in Lab1B:$(LAB_1B) Lab2B:$(LAB_2B); do \
	  lab=$${pair%%:*}; base=$${pair##*:}; \
	  zipname="$(DIST_DIR)/$(MSSV)_$(NAME)_$$lab.zip"; \
	  zippath="$(CURDIR)/$$zipname"; \
	  rm -f "$$zipname"; \
	  tmp=$$(mktemp -d); \
	  mkdir -p "$$tmp/cpp" "$$tmp/python"; \
	  cp "$(CPP_DIR)/$$base.cpp" "$$tmp/cpp/"; \
	  cp "$(PY_DIR)/$$base.py" "$$tmp/python/"; \
	  cp "$(OUT_DIR)/cpp/$(MSSV)_$${lab}_output.txt" "$$tmp/"; \
	  cp "$(OUT_DIR)/python/$(MSSV)_$${lab}_output.txt" "$$tmp/$(MSSV)_$${lab}_output_python.txt"; \
	  report=$$(ls PHIEU_BAO_CAO_$$lab.md $(OUT_DIR)/PHIEU_BAO_CAO_$$lab.md docs/PHIEU_BAO_CAO_$$lab.md 2>/dev/null | head -n 1); \
	  if [ -n "$$report" ]; then cp "$$report" "$$tmp/"; echo "  + phieu bao cao: $$report"; \
	  else echo "  ! CHUA CO PHIEU_BAO_CAO_$$lab.md (dong goi van hoan tat, thieu phieu bao cao)"; fi; \
	  reportdocx=$$(ls PHIEU_BAO_CAO_$$lab.docx $(OUT_DIR)/PHIEU_BAO_CAO_$$lab.docx docs/PHIEU_BAO_CAO_$$lab.docx 2>/dev/null | head -n 1); \
	  if [ -n "$$reportdocx" ]; then cp "$$reportdocx" "$$tmp/"; echo "  + phieu bao cao (Word): $$reportdocx"; \
	  else echo "  ! CHUA CO PHIEU_BAO_CAO_$$lab.docx (chay 'make docs' de sinh lai)"; fi; \
	  (cd "$$tmp" && zip -qr "$$zippath" .); \
	  rm -rf "$$tmp"; \
	  echo "  -> $$zipname"; \
	done

# =====================================================================
#  docs - sinh lai 5 file .docx (Word) tu 4 file .md
#     canh goi npm 'docx' (>= 9); node_modules phai nam NGOAI repo:
#         npm install --prefix /tmp/docxbuild docx
#         NODE_PATH=/tmp/docxbuild/node_modules make docs
# =====================================================================
docs:
	@if [ -z "$$NODE_PATH" ]; then \
	  echo "  ! Canh dat package 'docx' va tro bien moi truong NODE_PATH, vi du:"; \
	  echo "      npm install --prefix /tmp/docxbuild docx"; \
	  echo "      NODE_PATH=/tmp/docxbuild/node_modules make docs"; \
	  exit 1; \
	fi
	@if ! node -e "require.resolve('docx')" >/dev/null 2>&1; then \
	  echo "  ! Khong tim thay package 'docx' trong NODE_PATH='$$NODE_PATH'."; \
	  echo "      Cai dat: npm install --prefix /tmp/docxbuild docx"; \
	  echo "      chay lai: NODE_PATH=/tmp/docxbuild/node_modules make docs"; \
	  exit 1; \
	fi
	@node $(TOOLS_DIR)/make_reports_docx.js

# =====================================================================
#  clean - xoa build/ va dist/
#  KHONG xoa cac file ket qua chay trong output/ vi chung da duoc commit
#  (dung 'make clean-output' neu that su muon xoa).
# =====================================================================
clean:
	rm -rf $(BUILD_DIR) $(DIST_DIR)

clean-output:
	rm -f $(OUT_DIR)/cpp/$(MSSV)_*_output.txt $(OUT_DIR)/python/$(MSSV)_*_output.txt
	@rmdir $(OUT_DIR)/cpp $(OUT_DIR)/python $(OUT_DIR) 2>/dev/null || true

# xoa cac file .docx da sinh (khong commit - can 'make docs' de sinh lai)
clean-docs:
	rm -f PHIEU_BAO_CAO_Lab1A.docx PHIEU_BAO_CAO_Lab1B.docx \
	      PHIEU_BAO_CAO_Lab2A.docx PHIEU_BAO_CAO_Lab2B.docx \
	      PHIEU_BAO_CAO_BUOI1.docx

help:
	@echo "make all      - bien dich 4 bai C++ vao $(BUILD_DIR)/"
	@echo "make verify   - bien dich $(BUILD_DIR)/verify_1_1 (kiem chung cau hoi 1.1-1)"
	@echo "make run      - bien dich + chay ca 8 chuong trinh"
	@echo "make test     - bien dich + chay $(TOOLS_DIR)/check_targets.py"
	@echo "make output   - luu 8 file ket qua vao $(OUT_DIR)/"
	@echo "make docs     - sinh 5 file .docx (Word) tu 4 file .md (can NODE_PATH)"
	@echo "make package  - tao 2 file zip nop bai trong $(DIST_DIR)/"
	@echo "make clean    - xoa build/ va dist/ (giu nguyen output/ da commit)"
	@echo "make clean-output - xoa cac file ket qua chay trong $(OUT_DIR)/"
	@echo "make clean-docs   - xoa 5 file .docx da sinh"
