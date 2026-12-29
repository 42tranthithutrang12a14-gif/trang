# -*- coding: utf-8 -*-
"""Dựng BẢNG BÁO GIÁ panel/nhôm từ một file data/bao-gia-*.json.
Dùng: python build/build_baogia.py data/bao-gia-hiep-phat-29-12.json"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
D = json.load(open(os.path.join(ROOT, sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1], encoding='utf-8'))

def vn(n): return f'{n:,}'.replace(',', '.')
def fl(s): return float(s.replace(',', '.'))
DV = ['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín']
def doc3(n, full):
    tr, ch, dv = n//100, (n//10) % 10, n % 10; s = ''
    if full or tr > 0: s += DV[tr]+' trăm'
    if ch == 0:
        if dv > 0: s += (' lẻ ' if (tr > 0 or full) else '')+DV[dv]
    elif ch == 1:
        s += ' mười' if s else 'mười'
        if dv == 5: s += ' lăm'
        elif dv > 0: s += ' '+DV[dv]
    else:
        s += (' ' if s else '')+DV[ch]+' mươi'
        if dv == 1: s += ' mốt'
        elif dv == 5: s += ' lăm'
        elif dv > 0: s += ' '+DV[dv]
    return s.strip()
def docso(n):
    if n == 0: return 'không'
    u = ['', ' nghìn', ' triệu', ' tỷ']; g = []
    while n > 0: g.append(n % 1000); n //= 1000
    o = [doc3(g[i], i < len(g)-1)+u[i] for i in range(len(g)-1, -1, -1) if g[i]]
    s = ', '.join(o); return s[0].upper()+s[1:]

rows, tong = [], 0
for i, r in enumerate(D['dong'], 1):
    ten, dvt, tam, dai, kho, sl, gia, _mua = r
    tt = round(fl(sl)*gia); tong += tt
    rows.append(f'      <tr><td class="center">{i}</td><td class="sp">{ten}</td><td class="center">{dvt}</td>'
                f'<td class="num">{tam}</td><td class="num">{dai}</td><td class="center">{kho}</td>'
                f'<td class="num">{sl}</td><td class="num">{vn(gia)}</td><td class="num">{vn(tt)}</td></tr>')
rows.append(f'      <tr class="total grand"><td colspan="8" class="label">TỔNG TIỀN THANH TOÁN</td>'
            f'<td class="num">{vn(tong)}</td></tr>')
body = '\n'.join(rows)
so = D.get('so_bao_gia') or '<span class="fill" style="min-width:80px;">&nbsp;</span>'
vat_note = ('Đơn giá và tổng tiền nêu trên đã bao gồm thuế GTGT.' if D.get('da_gom_vat')
            else 'Đơn giá nêu trên chưa bao gồm thuế GTGT.')

HTML = f'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8" />
<title>Bảng báo giá — {D["khach_hang"]}</title>
<style>
  :root {{ --navy:#1D3A57; --navy-soft:#4A6580; --accent:#DD7A3E; }}
  .letterhead {{ margin-bottom:12px; }}
  .lh-main {{ display:flex; align-items:flex-start; justify-content:space-between; gap:16px; }}
  .lh-brand {{ display:flex; align-items:center; gap:14px; }}
  .logo {{ width:62px; height:62px; flex:0 0 62px; }}
  .lh-names {{ font-family:"Liberation Sans",Arial,"DejaVu Sans",sans-serif; }}
  .brand-name {{ font-size:21pt; font-weight:bold; color:var(--navy); letter-spacing:.5px; line-height:1.05; }}
  .brand-full {{ font-size:7.8pt; color:var(--navy-soft); letter-spacing:.5px; margin-top:3px; text-transform:uppercase; }}
  .brand-spec {{ font-size:8.2pt; color:#333; margin-top:5px; }}
  .brand-spec .dot {{ color:var(--accent); font-weight:bold; }}
  .lh-contact {{ font-family:"Liberation Sans",Arial,"DejaVu Sans",sans-serif; font-size:8.4pt; color:#333; text-align:right; line-height:1.55; white-space:nowrap; padding-top:2px; }}
  .lh-contact b {{ color:var(--navy); font-size:9pt; }}
  .lh-contact .lbl {{ color:#6B7A88; }}
  .lh-contact .email {{ color:var(--navy); margin-top:2px; }}
  .lh-rule {{ height:2.5px; background:var(--navy); margin:8px 0 0; position:relative; }}
  .lh-rule::after {{ content:""; position:absolute; left:0; top:0; bottom:0; width:92px; background:var(--accent); }}
  .lh-foot {{ font-family:"Liberation Sans",Arial,"DejaVu Sans",sans-serif; display:flex; justify-content:space-between; font-size:8pt; color:#56636E; padding-top:4px; }}
  @page {{ size:A4; margin:12mm; }}
  * {{ box-sizing:border-box; }}
  body {{ font-family:"Times New Roman",Times,serif; font-size:12.5pt; color:#000; margin:0; }}
  h1.title {{ text-align:center; font-size:18pt; margin:12px 0 2px; color:var(--navy); }}
  .sub-title {{ text-align:center; font-family:"Liberation Sans",Arial,sans-serif; font-size:8pt;
                letter-spacing:2px; color:var(--accent); text-transform:uppercase; margin-bottom:12px; }}
  .info-row {{ display:flex; margin-bottom:11px; }}
  .info-row .col1 {{ flex:0 0 62%; }} .info-row .col2 {{ flex:1; }}
  .info {{ margin-bottom:16px; }}
  .fill {{ display:inline-block; border-bottom:1px dotted #000; min-width:160px; }}
  table.goods {{ width:100%; border-collapse:collapse; margin-bottom:10px; border:1.5px solid #000; }}
  table.goods th, table.goods td {{ border:1px solid #000; padding:3px 6px; font-size:9.5pt; vertical-align:top; }}
  table.goods th {{ background:var(--navy); color:#fff; border-color:var(--navy); font-weight:bold; text-align:center; }}
  table.goods td.num {{ text-align:right; white-space:nowrap; }}
  table.goods td.center {{ text-align:center; }}
  table.goods td.sp {{ font-size:8.8pt; line-height:1.3; }}
  table.goods tr.total td {{ font-weight:bold; font-size:11pt; }}
  table.goods tr.total td.label {{ text-align:right; }}
  table.goods tr.grand td {{ font-size:12pt; background:#EEF2F6; }}
  .amount-words {{ font-weight:bold; font-style:italic; color:var(--navy); margin:0 0 4px; }}
  .fine {{ font-weight:bold; color:var(--navy); margin:6px 0 2px; }}
  .dk-h {{ font-family:"Liberation Sans",Arial,sans-serif; font-size:11pt; font-weight:bold;
           color:var(--navy); text-transform:uppercase; margin:14px 0 6px; }}
  .dk {{ margin:0 0 4px 14px; font-size:11pt; }}
  .signatures {{ display:flex; margin-top:20px; }}
  .signatures .sig {{ flex:1; text-align:center; }}
  .signatures .sig .role {{ font-weight:bold; }}
  .signatures .sig .hint {{ font-style:italic; font-size:10.5pt; }}
</style></head><body>
  <div class="letterhead">
    <div class="lh-main">
      <div class="lh-brand">
        <svg class="logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width="100" height="100" rx="24" fill="#1D3A57"/>
          <path d="M50 24 L85 78 L70 78 L50 48 L30 78 L15 78 Z" fill="#FFFFFF"/>
          <path d="M50 53 L68 78 L32 78 Z" fill="#DD7A3E"/>
        </svg>
        <div class="lh-names">
          <div class="brand-name">ĐẠI LOAN GIA</div>
          <div class="brand-full">Công ty TNHH Thương mại Dịch vụ Vật liệu Xây dựng</div>
          <div class="brand-spec">Gạch lát <span class="dot">•</span> Thiết bị vệ sinh, thiết bị ống nước <span class="dot">•</span> Máy năng lượng mặt trời</div>
        </div>
      </div>
      <div class="lh-contact">
        <div><span class="lbl">Ms. Trang</span> &nbsp;<b>0382 743 844</b></div>
        <div><span class="lbl">Ms. Loan</span> &nbsp;<b>0395 933 247</b></div>
        <div><span class="lbl">Tư vấn – xây dựng, Mr. Đại</span> &nbsp;<b>0987 616 055</b></div>
        <div class="email">dailoangia@gmail.com</div>
      </div>
    </div>
    <div class="lh-rule"></div>
    <div class="lh-foot">
      <span>Địa điểm kinh doanh: 373 - 374, Khu phố 4, Phường Hố Nai, Thành phố Đồng Nai</span>
      <span>MST: 3604042449</span>
    </div>
  </div>

  <h1 class="title">BẢNG BÁO GIÁ</h1>
  <div class="sub-title">Tấm panel cách nhiệt &amp; phụ kiện nhôm</div>

  <div class="info">
    <div class="info-row"><div style="flex:1"><b>Tên khách hàng:</b> {D["khach_hang"]}</div></div>
    <div class="info-row">
      <div class="col1"><b>Địa chỉ:</b> {D["dia_chi"]}</div>
      <div class="col2"><b>Ngày:</b> {D["ngay"]}</div>
    </div>
    <div class="info-row">
      <div class="col1"><b>Mã số thuế:</b> {D["mst"]}</div>
      <div class="col2"><b>Số:</b> {so}</div>
    </div>
    <div class="info-row">
      <div class="col1"><b>Điện thoại:</b> <span class="fill" style="min-width:235px;">&nbsp;</span></div>
      <div class="col2"><b>Loại tiền:</b> VND</div>
    </div>
  </div>

  <table class="goods">
    <thead><tr>
      <th style="width:4%">STT</th><th style="width:34%">Tên hàng</th><th style="width:6%">ĐVT</th>
      <th style="width:7%">Số tấm</th><th style="width:7%">Chiều dài</th><th style="width:6%">Khổ</th>
      <th style="width:9%">Số lượng</th><th style="width:11%">Đơn giá</th><th style="width:13%">Thành tiền</th>
    </tr></thead><tbody>
{body}
    </tbody></table>

  <p class="amount-words">Bằng chữ: {docso(tong)} đồng</p>
  <p class="fine">{vat_note}</p>

  <div class="dk-h">Điều kiện bán hàng</div>
  <p class="dk">• Bên bán chịu trách nhiệm lên hàng tại kho bên bán; bên mua chịu trách nhiệm bốc dỡ, xuống hàng tại nơi nhận hàng và các chi phí phát sinh nếu có.</p>
  <p class="dk">• Xác nhận đặt hàng tạm ứng 30%, 70% thanh toán ngay khi nhận hàng.</p>
  <p class="dk">• Chiều dài panel sai số ±10mm; khổ ngang và độ dày panel sai số ±2mm; sai số nhôm 10%.</p>
  <p class="dk">• Báo giá có giá trị trong vòng 15 ngày kể từ ngày lập.</p>

  <div class="signatures">
    <div class="sig"><div class="role">XÁC NHẬN CỦA KHÁCH HÀNG</div><div class="hint">(Ký, họ tên)</div></div>
    <div class="sig"><div class="role">NGƯỜI BÁO GIÁ</div><div class="hint">(Ký, họ tên, đóng dấu)</div>
      <div style="font-weight:bold;margin-top:50px;">Trần Thị Thu Trang</div></div>
  </div>
</body></html>
'''
name = os.path.splitext(os.path.basename(sys.argv[1]))[0].replace('bao-gia-', 'Bao-gia-')
out = os.path.join(ROOT, 'out', name+'.html')
open(out, 'w', encoding='utf-8').write(HTML)
print('tổng', vn(tong)); print(out)
