import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { quote, money } from '../../../lib/catalog';
import { validateCustomer } from '../../../lib/validation';
export const runtime = 'nodejs';
const headers = {'Cache-Control':'no-store, private, max-age=0'};
const fail = (message:string,status:number) => NextResponse.json({success:false,message},{status,headers});
export async function POST(request: Request) {
  try {
    if (!request.headers.get('content-type')?.includes('application/json')) return fail('Dữ liệu không hợp lệ.',415);
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin && origin !== `https://${request.headers.get('host')}`) return fail('Nguồn yêu cầu không hợp lệ.',403);
    if (Number(request.headers.get('content-length')) > 12000) return fail('Dữ liệu quá dài.',413);
    const reader = request.body?.getReader();
    if (!reader) return fail('Dữ liệu không hợp lệ.',400);
    const decoder = new TextDecoder(); let raw = '', size = 0;
    while (true) { const {done,value} = await reader.read(); if(done) break; size += value.byteLength; if(size>12000){await reader.cancel();return fail('Dữ liệu quá dài.',413);} raw += decoder.decode(value,{stream:true}); }
    raw += decoder.decode();
    if (raw.length>12000) return fail('Dữ liệu quá dài.',413);
    let data;
    try { data = JSON.parse(raw); } catch { return fail('Dữ liệu không hợp lệ.',400); }
    if (!data || typeof data !== 'object') return fail('Dữ liệu không hợp lệ.',400);
    const {ids,customer} = data;
    if (!Array.isArray(ids) || !ids.length || ids.length>100 || ids.some(id=>typeof id!=='string') || new Set(ids).size!==ids.length) return fail('Giỏ hàng không hợp lệ.',400);
    const order=quote(ids);
    if(order.items.length!==ids.length) return fail('Sản phẩm không còn khả dụng.',400);
    const field=(key:string)=>typeof customer?.[key]==='string'?customer[key].trim():'';
    const name=field('name'), email=field('email'), phone=field('phone'), note=field('note');
    if (customer?.website !== undefined && customer.website !== '') return fail('Yêu cầu không hợp lệ.',400);
    const errors = validateCustomer({name,email,phone,note});
    if (Object.keys(errors).length) return fail(Object.values(errors)[0]!,400);
    if (customer?.consent !== true) return fail('Vui lòng đồng ý gửi đơn.',400);
    const token=process.env.TELEGRAM_BOT_TOKEN, chatId=process.env.TELEGRAM_CHAT_ID;
    if(!token || !chatId) return fail('Kênh nhận đơn chưa được cấu hình. Vui lòng thử lại sau.',503);
    const id=randomUUID();
    const message=['🛒 ĐƠN HÀNG MỚI',`Mã: ${id}`,`Thời gian: ${new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}`,`Họ tên: ${name}`,`Email: ${email}`,`Điện thoại: ${phone}`,'','Sản phẩm:',...order.items.map(p=>`• ${p.name} — ${money(p.price)}`),`Giảm giá: ${money(order.discount)}`,`Tổng cộng: ${money(order.total)}`,`Ghi chú: ${note||'Không có'}`,'Trạng thái: Chờ xác nhận / chưa thanh toán'].join('\n');
    if(message.length>4000) return fail('Đơn hàng quá dài.',400);
    const response=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chatId,text:message}),signal:AbortSignal.timeout(10000),cache:'no-store'});
    const result=await response.json();
    if(!response.ok || result.ok!==true) return fail('Chưa thể gửi đơn hàng. Vui lòng thử lại sau.',502);
    return NextResponse.json({success:true,orderId:id},{headers});
  } catch {
    // Do not log request data, Telegram responses or token-bearing URLs.
    return fail('Không thể xác nhận đã gửi đơn. Vui lòng liên hệ cửa hàng trước khi gửi lại.',502);
  }
}
