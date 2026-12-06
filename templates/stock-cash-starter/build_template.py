"""Builds the Stock & Cash starter template (opens in Excel or Google Sheets)."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from datetime import date, timedelta
import sys

NIGHT="13201D"; SAND="EFE6D3"; OCHRE="97500F"; LINE="DCCFB4"
H=Font(bold=True,color="FFFFFF"); HF=PatternFill("solid",fgColor=NIGHT)
IN=PatternFill("solid",fgColor="FFF8E6")
thin=Border(bottom=Side(style="thin",color=LINE))
wb=Workbook()

def head(ws,cols,widths):
    ws.sheet_view.rightToLeft=True
    for i,(c,w) in enumerate(zip(cols,widths),1):
        cell=ws.cell(row=1,column=i,value=c); cell.font=H; cell.fill=HF
        cell.alignment=Alignment(horizontal="center",vertical="center",wrap_text=True)
        ws.column_dimensions[cell.column_letter].width=w
    ws.row_dimensions[1].height=36; ws.freeze_panes="A2"

# Read me
rm=wb.active; rm.title="اقرأني Read me"; rm.sheet_view.rightToLeft=True; rm.column_dimensions["A"].width=110
lines=[("قالب المخزون والكاش — نسخة بداية من Creativity",True),
("Stock & cash starter template — by Creativity",True),
("",False),
("البيانات الموجودة أمثلة وهمية. امسحها واكتب بياناتك. Sample rows are made up: delete them and enter yours.",False),
("",False),
("1) الأصناف Items: اكتب كل صنف مرة واحدة، مع سعر التكلفة وسعر البيع وحد إعادة الطلب.",False),
("2) حركة المخزون Movements: كل استلام (دخول) أو بيع/صرف (خروج) في سطر. اختار الفرع والصنف من القائمة.",False),
("3) المخزون Stock: بيتحسب تلقائياً. الحالة الحمراء = الإجمالي أقل من حد الطلب (اطلب)، أو في فرع خرج منه أكثر من الدخل (راجع).",False),
("4) الكاش Cash: كل فلوس داخلة أو طالعة في سطر، مع الطريقة (خزنة/بنك). الرصيد بيتحسب تلقائياً.",False),
("5) الديون Receivables: كل فاتورة آجلة في سطر. اكتب المدفوع لما الزبون يدفع. المتأخر أكثر من 30 يوم بيظهر بالأحمر.",False),
("",False),
("الخانات الصفراء للكتابة، والباقي معادلات لا تعدّلها. Yellow cells are for typing; the rest are formulas.",False),
("لفتحه في Google Sheets: ارفع الملف في Google Drive ثم افتحه بـ Google Sheets.",False),
("To use in Google Sheets: upload to Google Drive, then open with Google Sheets.",False)]
for i,(t,b) in enumerate(lines,1):
    c=rm.cell(row=i,column=1,value=t); c.font=Font(bold=b,size=14 if b else 11,color=OCHRE if b else "152022"); c.alignment=Alignment(wrap_text=True)

BR=["بورتسودان","الخرطوم","عطبرة"]
lists=wb.create_sheet("قوائم Lists"); lists.sheet_view.rightToLeft=True
for i,b in enumerate(BR,2): lists.cell(row=i,column=1,value=b)
lists["A1"]="الفروع Branches"; lists["B1"]="نوع الحركة Type"; lists["C1"]="الطريقة Method"
for i,v in enumerate(["دخول In","خروج Out"],2): lists.cell(row=i,column=2,value=v)
for i,v in enumerate(["خزنة Cash","بنك/تطبيق Bank"],2): lists.cell(row=i,column=3,value=v)
for c in "ABC": lists.column_dimensions[c].width=22; lists[c+"1"].font=H; lists[c+"1"].fill=HF

# Items
it=wb.create_sheet("الأصناف Items",1)
head(it,["الصنف Item","الوحدة Unit","سعر التكلفة Cost","سعر البيع Price","حد الطلب Reorder"],[28,14,18,18,16])
items=[("سكر 50 كيلو","جوال",118000,132000,40),("أرز 25 كيلو","جوال",74000,84000,30),("زيت 18 لتر","جركانة",96000,109000,30),("دقيق 50 كيلو","جوال",88000,99000,40)]
for r,row in enumerate(items,2):
    for c,v in enumerate(row,1): x=it.cell(row=r,column=c,value=v); x.fill=IN; x.border=thin
for r in range(2,102):
    for c in (3,4): it.cell(row=r,column=c).number_format="#,##0"

# Movements
mv=wb.create_sheet("حركة المخزون Movements",2)
head(mv,["التاريخ Date","الفرع Branch","الصنف Item","النوع Type","الكمية Qty","ملاحظة Note"],[14,16,26,14,12,30])
d0=date.today()-timedelta(days=10)
moves=[(0,"بورتسودان","سكر 50 كيلو","دخول In",200,"شحنة"),(1,"الخرطوم","سكر 50 كيلو","دخول In",80,"تحويل"),(2,"الخرطوم","سكر 50 كيلو","خروج Out",55,"بيع"),
(3,"بورتسودان","زيت 18 لتر","دخول In",120,"شحنة"),(4,"بورتسودان","زيت 18 لتر","خروج Out",40,"بيع"),(5,"عطبرة","دقيق 50 كيلو","دخول In",60,""),(6,"عطبرة","دقيق 50 كيلو","خروج Out",35,"بيع"),(7,"الخرطوم","أرز 25 كيلو","دخول In",50,"")]
for r,(dd,b,i,t,q,n) in enumerate(moves,2):
    for c,v in enumerate([d0+timedelta(days=dd),b,i,t,q,n],1): x=mv.cell(row=r,column=c,value=v); x.fill=IN; x.border=thin
for r in range(2,1002): mv.cell(row=r,column=1).number_format="yyyy-mm-dd"
dv1=DataValidation(type="list",formula1="='قوائم Lists'!$A$2:$A$4",allow_blank=True); dv2=DataValidation(type="list",formula1="='الأصناف Items'!$A$2:$A$101",allow_blank=True)
dv3=DataValidation(type="list",formula1="='قوائم Lists'!$B$2:$B$3",allow_blank=True)
for dv,col in ((dv1,"B"),(dv2,"C"),(dv3,"D")): mv.add_data_validation(dv); dv.add(f"{col}2:{col}1000")

# Stock (formulas)
st=wb.create_sheet("المخزون Stock",3)
cols=["الصنف Item"]+BR+["الإجمالي Total","القيمة Value","الحالة Status"]
head(st,cols,[26,14,14,14,14,18,22])
M="'حركة المخزون Movements'"
for r in range(2,42):
    st.cell(row=r,column=1,value=f"=IF('الأصناف Items'!A{r}=\"\",\"\",'الأصناف Items'!A{r})")
    for j,b in enumerate(BR,2):
        col=st.cell(row=1,column=j).column_letter
        st.cell(row=r,column=j,value=f'=IF($A{r}="","",SUMIFS({M}!$E:$E,{M}!$C:$C,$A{r},{M}!$B:$B,"{b}",{M}!$D:$D,"دخول In")-SUMIFS({M}!$E:$E,{M}!$C:$C,$A{r},{M}!$B:$B,"{b}",{M}!$D:$D,"خروج Out"))')
    st.cell(row=r,column=5,value=f'=IF($A{r}="","",SUM(B{r}:D{r}))')
    st.cell(row=r,column=6,value=f"=IF($A{r}=\"\",\"\",E{r}*'الأصناف Items'!C{r})").number_format="#,##0"
    st.cell(row=r,column=7,value=f"=IF($A{r}=\"\",\"\",IF(MIN(B{r}:D{r})<0,\"خطأ: خروج أكثر من دخول Check\",IF(E{r}<'الأصناف Items'!E{r},\"ناقص، اطلب Reorder\",\"كويس OK\")))")
    for c in range(1,8): st.cell(row=r,column=c).border=thin
red=PatternFill("solid",fgColor="F6DCD7")
st.conditional_formatting.add("B2:D41",FormulaRule(formula=["AND(ISNUMBER(B2),B2<0)"],fill=red))
st.conditional_formatting.add("G2:G41",FormulaRule(formula=['G2<>"كويس OK"'],fill=red))

# Cash
ca=wb.create_sheet("الكاش Cash",4)
head(ca,["التاريخ Date","البيان Description","داخل In","طالع Out","الطريقة Method","رصيد الخزنة Cash box","رصيد البنك Bank","الإجمالي Total"],[14,30,16,16,18,18,18,18])
cash=[(0,"رصيد أول المدة Opening",5000000,0,"خزنة Cash"),(0,"رصيد أول المدة Opening",20000000,0,"بنك/تطبيق Bank"),(2,"مبيعات كاش",7260000,0,"خزنة Cash"),(3,"وقود مولّد",0,650000,"خزنة Cash"),(5,"تحويل من زبون",4400000,0,"بنك/تطبيق Bank"),(8,"إيجار المخزن",0,6000000,"بنك/تطبيق Bank")]
for r,(dd,ds,i,o,m) in enumerate(cash,2):
    for c,v in enumerate([d0+timedelta(days=dd),ds,i,o,m],1): x=ca.cell(row=r,column=c,value=v); x.fill=IN; x.border=thin
for r in range(2,1002):
    ca.cell(row=r,column=1).number_format="yyyy-mm-dd"
    for c in (3,4,6,7,8): ca.cell(row=r,column=c).number_format="#,##0"
    ca.cell(row=r,column=6,value=f'=IF(AND(C{r}="",D{r}=""),"",SUMIFS($C$2:C{r},$E$2:E{r},"خزنة Cash")-SUMIFS($D$2:D{r},$E$2:E{r},"خزنة Cash"))')
    ca.cell(row=r,column=7,value=f'=IF(AND(C{r}="",D{r}=""),"",SUMIFS($C$2:C{r},$E$2:E{r},"بنك/تطبيق Bank")-SUMIFS($D$2:D{r},$E$2:E{r},"بنك/تطبيق Bank"))')
    ca.cell(row=r,column=8,value=f'=IF(F{r}="","",F{r}+G{r})')
dv4=DataValidation(type="list",formula1="='قوائم Lists'!$C$2:$C$3",allow_blank=True); ca.add_data_validation(dv4); dv4.add("E2:E1000")

# Receivables
rc=wb.create_sheet("الديون Receivables",5)
head(rc,["الزبون Customer","تاريخ الفاتورة Invoice date","المبلغ Amount","المدفوع Paid","الباقي Balance","عدد الأيام Days","الحالة Status"],[26,16,16,16,16,12,18])
debts=[("بقالة الأمل",d0-timedelta(days=37),4400000,0),("سوبرماركت النيلين",d0+timedelta(days=3),2100000,1000000),("محلات ود الحاج",d0+timedelta(days=8),1650000,0)]
for r,(cu,dd,a,p) in enumerate(debts,2):
    for c,v in enumerate([cu,dd,a,p],1): x=rc.cell(row=r,column=c,value=v); x.fill=IN; x.border=thin
for r in range(2,502):
    rc.cell(row=r,column=2).number_format="yyyy-mm-dd"
    for c in (3,4,5): rc.cell(row=r,column=c).number_format="#,##0"
    rc.cell(row=r,column=5,value=f'=IF(C{r}="","",C{r}-D{r})')
    rc.cell(row=r,column=6,value=f'=IF(OR(C{r}="",E{r}<=0),"",TODAY()-B{r})')
    rc.cell(row=r,column=7,value=f'=IF(C{r}="","",IF(E{r}<=0,"مدفوع Paid",IF(F{r}>30,"متأخر Late","مفتوح Open")))')
rc.conditional_formatting.add("G2:G501",FormulaRule(formula=['LEFT(G2,5)="متأخر"'],fill=red))
rc["I1"]="إجمالي الديون Total owed"; rc["I1"].font=Font(bold=True); rc["J1"]="=SUM(E2:E501)"; rc["J1"].number_format="#,##0"
rc["I2"]="متأخر +30 يوم Over 30 days"; rc["I2"].font=Font(bold=True,color=OCHRE); rc["J2"]='=SUMIFS(E2:E501,F2:F501,">30")'; rc["J2"].number_format="#,##0"
rc.column_dimensions["I"].width=26; rc.column_dimensions["J"].width=18

wb.move_sheet("قوائم Lists",offset=10)
wb.save(sys.argv[1] if len(sys.argv)>1 else "stock-cash-starter.xlsx")
print("saved")
