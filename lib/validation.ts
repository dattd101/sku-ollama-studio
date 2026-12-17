type Fields = {name:string;email:string;phone:string;note:string};
export function validateCustomer(customer:Fields):Partial<Record<keyof Fields,string>> {
  const errors:Partial<Record<keyof Fields,string>> = {};
  const name=customer.name.trim().normalize('NFC');
  const email=customer.email.trim();
  const local=email.split('@')[0];
  if(name.length<2 || name.length>60 || !/^[\p{Script=Latin}]+(?: +[\p{Script=Latin}]+)*$/u.test(name)) errors.name='Không hỗ trợ họ tên này. Chỉ nhập chữ cái và khoảng trắng (2–60 ký tự).';
  if(local.length<6 || local.length>30 || !/^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/i.test(email)) errors.email='Không hỗ trợ email này. Vui lòng nhập Gmail hợp lệ.';
  if(!/^(03[2-9]|086|09[678]|070|07[6-9]|089|090|093|08[1-5]|088|091|094)\d{7}$/.test(customer.phone.trim())) errors.phone='Không hỗ trợ số điện thoại này. Chỉ nhận 10 số thuộc đầu số Viettel, MobiFone hoặc VinaPhone.';
  if(customer.note.length>300) errors.note='Ghi chú tối đa 300 ký tự.';
  return errors;
}
