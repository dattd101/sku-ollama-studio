import {fileURLToPath} from 'node:url';
import ExcelJS from 'exceljs';
import {writeFile, rename} from 'node:fs/promises';
const input = new URL('../path-db/products.xlsx', import.meta.url);
const output = new URL('../path-db/products.json', import.meta.url);
const temp = new URL('../path-db/products.json.tmp', import.meta.url);
const workbook = new ExcelJS.Workbook();
await workbook.xlsx.readFile(fileURLToPath(input));
const sheet = workbook.getWorksheet('Products');
if (!sheet) throw new Error('Thiếu sheet Products');
const columns = ['id','name','desc','price','icon','features','active','sort'];
const header = sheet.getRow(1);
const indexes = Object.fromEntries(columns.map(key => {
  const i = header.values.findIndex(v => String(v).trim() === key);
  if (i < 1) throw new Error(`Thiếu cột ${key}`);
  return [key,i];
}));
const products = [], ids = new Set();
sheet.eachRow((row,n) => {
  if (n === 1 || columns.every(k => !row.getCell(indexes[k]).text.trim())) return;
  const get = k => row.getCell(indexes[k]).text.trim();
  const id = get('id'), name = get('name'), desc = get('desc');
  const price = Number(get('price')), sort = Number(get('sort') || n);
  const active = get('active').toLowerCase();
  if (!id || !name || ids.has(id) || !get('price') || !Number.isSafeInteger(price) || price < 0 || !Number.isFinite(sort) || !['true','false','1','0'].includes(active)) throw new Error(`Dữ liệu không hợp lệ tại dòng ${n}`);
  ids.add(id);
  products.push({id,name,desc,price,icon:get('icon'),features:get('features').split('|').map(s=>s.trim()).filter(Boolean),active:['true','1'].includes(active),sort});
});
products.sort((a,b)=>a.sort-b.sort);
await writeFile(temp, JSON.stringify(products,null,2)+'\n','utf8');
await rename(temp,output);
console.log(`Đã đồng bộ ${products.length} sản phẩm.`);

const faqBook = new ExcelJS.Workbook();
await faqBook.xlsx.readFile(fileURLToPath(new URL('../path-db/faq.xlsx', import.meta.url)));
const faqSheet = faqBook.getWorksheet('FAQ');
if (!faqSheet) throw new Error('Thiếu sheet FAQ');
const faqColumns = ['question','answer','active','sort'];
const faqIndexes = Object.fromEntries(faqColumns.map(key => {
  const i = faqSheet.getRow(1).values.findIndex(v=>String(v).trim()===key);
  if(i<1) throw new Error(`FAQ: Thiếu cột ${key}`);
  return [key,i];
}));
const faqs = [], questions = new Set();
faqSheet.eachRow((row,n)=>{
  if(n===1) return;
  const get=k=>row.getCell(faqIndexes[k]).text.trim();
  if(faqColumns.every(k=>!get(k))) return;
  const question=get('question'), answer=get('answer'), active=get('active').toLowerCase()||'true', sort=Number(get('sort')||n);
  if(!question||!answer||questions.has(question)||!['true','false','1','0'].includes(active)||!Number.isFinite(sort)) throw new Error(`FAQ: Dữ liệu không hợp lệ tại dòng ${n}`);
  questions.add(question); faqs.push({question,answer,active:['true','1'].includes(active),sort});
});
faqs.sort((a,b)=>a.sort-b.sort);
const faqTemp=new URL('../path-db/faq.json.tmp',import.meta.url);
await writeFile(faqTemp,JSON.stringify(faqs,null,2)+'\n','utf8');
await rename(faqTemp,new URL('../path-db/faq.json',import.meta.url));
console.log(`Đã đồng bộ ${faqs.length} câu hỏi FAQ.`);
