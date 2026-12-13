"""Project the selected events into the offline campaign, preserving uncertainty."""
import json
from pathlib import Path
d=json.loads(Path('references/historical-reference/world/atlas-data.json').read_text())
events={e['id']:e for e in d['events']}
places={p['id']:p for p in d['places']}
rows="""184-oath zhuo 关羽、张飞 保乡里，护军过桥，破程远志
199-chezhou xiapi 关羽、张飞 破车胄，夺下邳
202-bowang bowang 赵云 引追军入伏火
208-retreat xinye 张飞 护百姓出南门
208-changban changban 赵云、张飞 寻阿斗，守断桥
208-redcliffs chibi 刘备军、周瑜、黄盖 接火船，夺栈桥
208-huarong huarong 关羽 追至泥道，放曹北还
209-changsha changsha 关羽、黄忠 战杨龄，会黄忠
212-luo fu 黄忠、魏延 接粮队，破张任
212-luo luocheng 刘备军 破雒城，赴成都受降
219-dingjun dingjun 黄忠 乘高破鹿角，定汉中
190-hulao hulao 刘备、关羽、张飞 破华雄，合战吕布
200-baima baima 关羽 破麾下卫队，解白马围
200-fivepasses luoyang 关羽 护两嫂过五关，古城释疑
213-bajun bajun 张飞 生擒严颜，解缚为宾
214-jiameng-duel jiameng 张飞、马超 挑灯较勇，战至罢斗
215-dangqu dangqu 张飞 断前后军，安巴西"""
notes=['程远志出自演义，张角雷法为原创','车胄败亡有史据，阵前交手为改编','李典察伏有史据，决战为改编','曹仁为演义对手','史载曹纯追击，桥头交锋为改编','文聘接战为改编，曹操撤离','义释为演义，张辽殿后为改编','二将相惜为演义','涪水单挑为改编','刘循守雒，受降在成都','黄忠下击有史据','三英战吕布为演义，史载孙坚军破华雄','关羽斩颜良见关羽传','五关与古城为演义，洛阳作文学锚点，其余不定线','张飞擒释严颜见张飞传','挑灯夜战为演义，马超归刘有史据','张郃败走见张飞传']
out=[]
for line,n in zip(rows.splitlines(),notes):
 e,p,f,g=line.split();x=events['EV-'+e];a=places['LOC-'+p]
 assert a['lon'] and a['lat']
 out.append(dict(eventId=x['id'],siteId=a['id'],lon=a['lon'],lat=a['lat'],precision=a['precision'],grade={'B':'史传','D':'演义','B+D':'史传与演义'}[x['grade']],refs=x['sources'],focus=f,goal=g,note=n))
# Keep interludes outside the scored stage order. Several coordinate anchors are disputed.
for i,ids in {11:['191-pingyuan','193-xuzhou','196-xiapi','198-lubu'],13:['200-gucheng','200-ye'],2:['207-longzhong'],4:['208-alliance'],15:['211-tongguan'],9:['214-chengdu'],16:['215-yiyang'],10:['219-hanshui','219-king']}.items():
    records=[]
    for id in ids:
        e=events['EV-'+id];p=places[e['locations'][0]]
        records.append(dict(id=e['id'],name=e['title'],era=e['era'],detail=e['history'],site=p['ancient'],lon=p['lon'],lat=p['lat'],precision=p['precision'],grade=e['grade']))
    out[i]['interludes']=records
Path('src/annal-sources.js').write_text("const AnnalSources="+json.dumps(out,ensure_ascii=False)+";\nif(typeof module!=='undefined')module.exports=AnnalSources;\n")
