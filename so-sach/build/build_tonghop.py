# -*- coding: utf-8 -*-
"""Dựng BẢNG TỔNG HỢP CÔNG NỢ KHÁCH HÀNG từ data/khach-hang.json."""
import json, os, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
D = json.load(open(os.path.join(ROOT, 'data', 'khach-hang.json'), encoding='utf-8'))

def vn(n): return f'{n:,}'.replace(',', '.')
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
    units = ['', ' nghìn', ' triệu', ' tỷ']; g = []
    while n > 0: g.append(n % 1000); n //= 1000
    o = [doc3(g[i], i < len(g)-1)+units[i] for i in range(len(g)-1, -1, -1) if g[i]]
    s = ', '.join(o); return s[0].upper()+s[1:]

KH = D['khach_co_so_chi_tiet']
for k in KH:
    k['phai_thu'] = k['tien_hang'] + k['no_cu']
    k['con_lai'] = k['phai_thu'] - k['da_thu']
T = {f: sum(k[f] for k in KH) for f in ('tien_hang','no_cu','phai_thu','da_thu','con_lai')}
CHUA = D['khach_chua_lap_so']
T_chua = sum(k['doanh_thu'] for k in CHUA)

rows = []
for i, k in enumerate(KH, 1):
    rows.append(
        f'      <tr><td class="center">{i}</td>'
        f'<td><b>{k["ten"]}</b><div class="sub">{k["cong_trinh"]} · {k["dien_thoai"]}</div></td>'
        f'<td class="center small">{k["ky"]}</td><td class="center">{k["so_dong"]}</td>'
        f'<td class="num">{vn(k["tien_hang"])}</td>'
        f'<td class="num">{vn(k["no_cu"]) if k["no_cu"] else "—"}</td>'
        f'<td class="num">{vn(k["phai_thu"])}</td>'
        f'<td class="num">{vn(k["da_thu"]) if k["da_thu"] else "—"}</td>'
        f'<td class="num bold">{vn(k["con_lai"])}</td></tr>')
rows.append(
    f'      <tr class="total grand"><td colspan="4" class="label">CỘNG</td>'
    f'<td class="num">{vn(T["tien_hang"])}</td><td class="num">{vn(T["no_cu"])}</td>'
    f'<td class="num">{vn(T["phai_thu"])}</td><td class="num">{vn(T["da_thu"])}</td>'
    f'<td class="num">{vn(T["con_lai"])}</td></tr>')
body = '\n'.join(rows)

crows = []
for i, k in enumerate(CHUA, 1):
    extra = f' · MST {k["mst"]}' if k.get('mst') else (f' · {k["dien_thoai"]}' if k.get('dien_thoai') else '')
    crows.append(
        f'      <tr><td class="center">{i}</td>'
        f'<td><b>{k["ten"]}</b><div class="sub">{k["ky"]}{extra}</div></td>'
        f'<td class="center">{k["so_don"]}</td>'
        f'<td class="num">{vn(k["doanh_thu"])}</td>'
        f'<td class="small">{k["trang_thai"]}</td></tr>')
crows.append(f'      <tr class="total grand"><td colspan="3" class="label">CỘNG</td>'
             f'<td class="num">{vn(T_chua)}</td><td></td></tr>')
cbody = '\n'.join(crows)

tt_rows = []
for k in KH:
    for p in k['thanh_toan']:
        tt_rows.append((p['ngay'], k['ten'], p['hinh_thuc'], p['noi_dung'], p['so_tien']))
def _key(r):
    d, m, y = r[0].split('/'); return (int(y), int(m), int(d))
tt_rows.sort(key=_key)
tt = '\n'.join(
    f'      <tr><td class="center">{d}</td><td>{t}</td><td class="center">{h}</td>'
    f'<td class="small">{nd}</td><td class="num">{vn(x)}</td></tr>'
    for d, t, h, nd, x in tt_rows)
tt += (f'\n      <tr class="total grand"><td colspan="4" class="label">CỘNG ĐÃ THU</td>'
       f'<td class="num">{vn(T["da_thu"])}</td></tr>')

cn = D['cap_nhat']
cn_vn = datetime.date.fromisoformat(cn).strftime('%d/%m/%Y')

HTML = f'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8" />
<title>Bảng tổng hợp công nợ khách hàng</title>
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
  @page {{ size:A4; margin:11mm; }}
  * {{ box-sizing:border-box; }}
  body {{ font-family:"Times New Roman",Times,serif; font-size:12pt; color:#000; margin:0; }}
  h1.title {{ text-align:center; font-size:18pt; margin:10px 0 2px; color:var(--navy); }}
  .asof {{ text-align:center; font-size:10.5pt; color:var(--navy-soft); margin-bottom:13px; }}
  h2.sec {{ font-size:11.5pt; color:var(--navy); margin:10px 0 5px; text-transform:uppercase;
            font-family:"Liberation Sans",Arial,sans-serif; letter-spacing:.3px; }}
  table.goods {{ width:100%; border-collapse:collapse; margin-bottom:6px; border:1.5px solid #000; }}
  table.goods th, table.goods td {{ border:1px solid #000; padding:3px 6px; font-size:9.6pt; vertical-align:top; }}
  table.goods th {{ background:var(--navy); color:#fff; border-color:var(--navy); font-weight:bold; text-align:center; }}
  table.goods td.num {{ text-align:right; white-space:nowrap; }}
  table.goods td.center {{ text-align:center; }}
  table.goods td.bold {{ font-weight:bold; }}
  table.goods td.small {{ font-size:8.6pt; }}
  .sub {{ font-size:8.4pt; color:#56636E; margin-top:1px; }}
  table.goods tr.total td {{ font-weight:bold; font-size:10.5pt; }}
  table.goods tr.total td.label {{ text-align:right; }}
  table.goods tr.grand td {{ background:#EEF2F6; }}
  .amount-words {{ font-weight:bold; font-style:italic; color:var(--navy); margin:4px 0 0; font-size:11.5pt; }}
  .note {{ font-size:9.5pt; color:#56636E; margin:5px 0 0; }}
  .signatures {{ display:flex; margin-top:10px; }}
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

  <h1 class="title">BẢNG TỔNG HỢP CÔNG NỢ KHÁCH HÀNG</h1>
  <div class="asof">Số liệu cập nhật đến ngày {cn_vn}</div>

  <h2 class="sec">A. Khách hàng đã lập sổ công nợ chi tiết</h2>
  <table class="goods">
    <thead><tr>
      <th style="width:4%">STT</th><th style="width:26%">Khách hàng / Công trình</th>
      <th style="width:14%">Kỳ phát sinh</th><th style="width:5%">Số dòng</th>
      <th style="width:12%">Tiền hàng</th><th style="width:10%">Nợ cũ</th>
      <th style="width:12%">Phải thu</th><th style="width:9%">Đã thu</th><th style="width:12%">Còn phải thu</th>
    </tr></thead><tbody>
{body}
    </tbody></table>
  <p class="amount-words">Tổng còn phải thu: {vn(T["con_lai"])}đ <span style="font-weight:normal;">({docso(T["con_lai"])} đồng)</span></p>

  <h2 class="sec">B. Khách hàng chưa lập sổ công nợ chi tiết</h2>
  <table class="goods">
    <thead><tr>
      <th style="width:4%">STT</th><th style="width:30%">Khách hàng</th>
      <th style="width:7%">Số đơn</th><th style="width:14%">Doanh thu</th><th style="width:45%">Tình trạng</th>
    </tr></thead><tbody>
{cbody}
    </tbody></table>
  <p class="note">Hai khách ở mục B đã xuất hàng và ghi nhận doanh thu nhưng chưa đối chiếu xong thanh toán, nên chưa cộng vào công nợ ở mục A.</p>

  <h2 class="sec">C. Chi tiết các khoản đã thu</h2>
  <table class="goods">
    <thead><tr>
      <th style="width:11%">Ngày</th><th style="width:26%">Khách hàng</th>
      <th style="width:14%">Hình thức</th><th style="width:36%">Nội dung</th><th style="width:13%">Số tiền</th>
    </tr></thead><tbody>
{tt}
    </tbody></table>
  <p class="note">Lưu ý: các khoản chuyển khoản trên đều vào tài khoản cá nhân (Mr. Đại, Ms. Loan, Ms. Trang), không phải tài khoản công ty.</p>

  <div class="signatures">
    <div class="sig"><div class="role">NGƯỜI LẬP BẢNG</div><div class="hint">(Ký, họ tên)</div></div>
    <div class="sig"><div class="role">GIÁM ĐỐC</div><div class="hint">(Ký, họ tên, đóng dấu)</div>
      <div style="font-weight:bold;margin-top:30px;">Trần Thị Thu Trang</div></div>
  </div>
</body></html>
'''
out = os.path.join(ROOT, 'out', 'Bang-tong-hop-cong-no-khach-hang.html')
open(out, 'w', encoding='utf-8').write(HTML)
print('tiền hàng', vn(T['tien_hang']), '| nợ cũ', vn(T['no_cu']), '| phải thu', vn(T['phai_thu']),
      '| đã thu', vn(T['da_thu']), '| còn', vn(T['con_lai']))
print('mục B:', vn(T_chua))
print(out)
