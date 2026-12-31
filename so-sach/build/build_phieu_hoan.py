# -*- coding: utf-8 -*-
"""Dựng PHIẾU MUA HÀNG gộp nhiều công trình từ data/anh-hoan-chi-tiet.json."""
import json, os, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
D = json.load(open(os.path.join(ROOT, 'data', 'anh-hoan-chi-tiet.json'), encoding='utf-8'))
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
    u = ['', ' nghìn', ' triệu', ' tỷ']; g = []
    while n > 0: g.append(n % 1000); n //= 1000
    o = [doc3(g[i], i < len(g)-1)+u[i] for i in range(len(g)-1, -1, -1) if g[i]]
    s = ', '.join(o); return s[0].upper()+s[1:]

ROWS = D['dong']
sub = collections.OrderedDict()
for r in ROWS: sub.setdefault(r[0], 0); sub[r[0]] += r[6]
tien = sum(r[6] for r in ROWS)
paid = sum(p['so_tien'] for p in D['thanh_toan'])
bal = tien - paid

out, i, prev = [], 0, None
for ct, ngay, ten, dvt, sl, gia, tt in ROWS:
    if prev is not None and ct != prev:
        out.append(f'      <tr class="total sub"><td colspan="7" class="label">Cộng công trình {prev}</td>'
                   f'<td class="num">{vn(sub[prev])}</td></tr>')
    prev = ct; i += 1
    out.append(f'      <tr><td class="center ct">{ct}</td><td class="center">{ngay}</td><td class="center">{i}</td>'
               f'<td>{ten}</td><td class="center">{dvt}</td><td class="num">{sl}</td>'
               f'<td class="num">{vn(gia)}</td><td class="num">{vn(tt)}</td></tr>')
out.append(f'      <tr class="total sub"><td colspan="7" class="label">Cộng công trình {prev}</td>'
           f'<td class="num">{vn(sub[prev])}</td></tr>')
out.append(f'      <tr class="total"><td colspan="7" class="label">Tổng tiền hàng</td><td class="num">{vn(tien)}</td></tr>')
out.append(f'      <tr class="total"><td colspan="7" class="label">Đã thanh toán</td>'
           f'<td class="num">{vn(paid) if paid else "—"}</td></tr>')
out.append(f'      <tr class="total grand"><td colspan="7" class="label">Số dư còn lại</td><td class="num">{vn(bal)}</td></tr>')
body = '\n'.join(out)
ctrow = ' · '.join(f'{k} ({vn(v)}đ)' for k, v in sub.items())

HTML = f'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8" />
<title>Phiếu mua hàng — Anh Hoan</title>
<style>
  :root {{ --navy:#1D3A57; --navy-soft:#4A6580; --accent:#DD7A3E; }}
  .letterhead {{ margin-bottom:10px; }}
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
  body {{ font-family:"Times New Roman",Times,serif; font-size:12.5pt; color:#000; margin:0; }}
  h1.title {{ text-align:center; font-size:18pt; margin:8px 0 8px; color:var(--navy); }}
  .info-row {{ display:flex; margin-bottom:6px; }}
  .info-row .col1 {{ flex:0 0 52%; }} .info-row .col2 {{ flex:1; }}
  .fill {{ display:inline-block; border-bottom:1px dotted #000; min-width:160px; }}
  .divider {{ border-bottom:1px dotted #000; margin:3px 0 8px; }}
  table.goods {{ width:100%; border-collapse:collapse; margin-bottom:10px; border:1.5px solid #000; }}
  table.goods th, table.goods td {{ border:1px solid #000; padding:1.5px 6px; font-size:9.4pt; }}
  table.goods th {{ background:var(--navy); color:#fff; border-color:var(--navy); font-weight:bold; text-align:center; }}
  table.goods td.num {{ text-align:right; }}
  table.goods td.center {{ text-align:center; }}
  table.goods td.ct {{ font-size:8.2pt; color:#36495C; white-space:nowrap; }}
  table.goods tr.total td {{ font-weight:bold; font-size:10.5pt; }}
  table.goods tr.total td.label {{ text-align:right; }}
  table.goods tr.sub td {{ background:#F4F7FA; font-size:10pt; }}
  table.goods tr.grand td {{ font-size:12pt; background:#EEF2F6; }}
  .amount-words {{ font-weight:bold; font-style:italic; color:var(--navy); margin:0 0 6px; }}
  .note-line {{ margin-bottom:6px; font-size:11pt; }}
  .signatures {{ display:flex; margin-top:16px; }}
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

  <h1 class="title">PHIẾU MUA HÀNG</h1>

  <div class="info">
    <div class="info-row">
      <div class="col1"><b>Khách hàng:</b> {D["khach_hang"]}</div>
      <div class="col2"><b>Từ ngày:</b> {D["ky"]}</div>
    </div>
    <div class="info-row">
      <div class="col1"><b>Điện thoại:</b> {D["dien_thoai"]}</div>
      <div class="col2"><b>Công trình:</b> {' · '.join(sub.keys())}</div>
    </div>
    <div class="divider"></div>
  </div>

  <table class="goods">
    <thead><tr>
      <th style="width:13%">Công trình</th><th style="width:7%">Ngày</th><th style="width:4%">STT</th>
      <th style="width:31%">Tên mặt hàng</th><th style="width:7%">Đvt</th><th style="width:8%">Số lượng</th>
      <th style="width:12%">Đơn giá</th><th style="width:15%">Thành tiền</th>
    </tr></thead><tbody>
{body}
    </tbody></table>

  <p class="amount-words">Số dư còn lại: {vn(bal)}đ <span style="font-weight:normal;">({docso(bal)} đồng)</span></p>
  <p class="note-line"><b>Chia theo công trình:</b> {ctrow}</p>
  <p class="note-line"><b>Ghi chú:</b> <span class="fill" style="min-width:470px;">&nbsp;</span></p>

  <div class="signatures">
    <div class="sig"><div class="role">NGƯỜI LẬP PHIẾU</div><div class="hint">(Ký, họ tên)</div></div>
    <div class="sig"><div class="role">KHÁCH HÀNG</div><div class="hint">(Ký, họ tên)</div></div>
  </div>
</body></html>
'''
out_f = os.path.join(ROOT, 'out', 'Phieu-mua-hang-Anh-Hoan.html')
open(out_f, 'w', encoding='utf-8').write(HTML)
print('dòng', len(ROWS), '| tiền hàng', vn(tien), '| còn lại', vn(bal))
for k, v in sub.items(): print('   ', k, vn(v))
print(out_f)
