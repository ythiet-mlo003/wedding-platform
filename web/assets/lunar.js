function lunarVN(date){
 const day=Date.parse(date+'T00:00:00Z')/86400000;
 if(!Number.isInteger(day)||date<'2020-01-01'||date>'2099-12-31')return '';
 const row=window.tmMonths.findLast(x=>x[0]<=day);if(!row)return '';
 const [start,month,year,leap]=row;
 const stem='Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' '),branch='Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ');
 return 'Âm lịch · '+(day-start+1)+' tháng '+month+(leap?' nhuận':'')+' năm '+stem[(year+6)%10]+' '+branch[(year+8)%12]
}
