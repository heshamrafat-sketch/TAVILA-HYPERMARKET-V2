import csv, json, os, urllib.request, datetime, re
REF='lvljbyyrkhczevxkebsm'
TOK=open(os.path.expanduser('~/.vault/supabase-management-token-tavila-2dd498/password')).read().strip()
def sql(q):
    req=urllib.request.Request('https://api.supabase.com/v1/projects/'+REF+'/database/query',
        data=json.dumps({'query':q}).encode(), method='POST',
        headers={'Authorization':'Bearer '+TOK,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=100) as r: return json.loads(r.read().decode() or '[]')
    except urllib.error.HTTPError as e: raise SystemExit('SQLERR '+str(e.code)+' '+e.read().decode()[:400])
def q(v):
    if v is None: return 'null'
    s=str(v).strip()
    return 'null' if s=='' else "'"+s.replace("'","''")+"'"
def num(v):
    if v is None: return None
    s=str(v).strip().replace(',','')
    m=re.search(r'\d+(?:\.\d+)?', s)
    return float(m.group()) if m else None
D='/downloads/'
PAIRS=[
 ('stores-8846ecf6.csv','products-85916dd0.csv','ملابس وأقمشة'),
 ('stores-a19e7ed1.csv','products-b0651fb6.csv','موبايلات وأجهزة'),
 ('b1_stores-6afc2152.csv','b1_products-8b240b57.csv','مطاعم وديكور'),
 ('b2_stores-94d53879.csv','b2_products-aa7c5645.csv','دفعة٢'),
 ('batch3_stores-b22cdbcd.csv','batch3_products-4a59117c.csv','ساعات'),
 ('batch2_stores-36ab02c7.csv',None,'إكسسوارات وهدايا'),
]
out=[]
before=sql("select (select count(*) from merchant_stores) s, (select count(*) from store_offers) o;")
for sf,pf,label in PAIRS:
    srows=list(csv.DictReader(open(D+sf,encoding='utf-8-sig')))
    vals=[]
    for r in srows:
        name=(r.get('name') or '').strip()
        if not name: continue
        st=(r.get('source_type') or '').strip()
        status={'دليل':'directory','منصة بيع':'platform','تابع':'branch','مباشر':'direct'}.get(st,'direct')
        pub='true' if str(r.get('publishes_prices','')).strip() in ('1','true','True','نعم') else 'false'
        lpc=r.get('last_post_checked') or ''
        lpc_sql=(q(lpc[:10])+'::date') if re.match(r'^\d{4}-\d{2}-\d{2}',lpc) else 'null'
        vals.append('('+','.join([q(name),q(r.get('category')),q(r.get('area')),q(r.get('address')),
            q(r.get('phone') or r.get('whatsapp')),q(r.get('facebook_url')),q(r.get('instagram_url')),
            q(r.get('tiktok_url')),q(r.get('website_url')),q(r.get('catalog_url')),q(r.get('media_source_url')),
            pub,lpc_sql,q(status),q(r.get('directory_url') or r.get('source_url')),q(label),
            q('batch:'+sf)])+')')
    if vals:
        sql("""insert into public.merchant_stores
        (store_name,category,area,address,phone,facebook_url,instagram_url,tiktok_url,website,catalog_url,media_source_url,publishes_prices,last_post_checked,source_status,source_url,source_name,external_ref,is_listed,products_status)
        select v.a,v.b,v.c,v.d,v.e,v.f,v.g,v.h,v.i,v.j,v.k,v.l,v.m::date,v.n,v.o,v.p,v.q,true,'none'
        from (values """+','.join(vals)+""") as v(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q)
        where not exists (select 1 from public.merchant_stores s where lower(btrim(s.store_name))=lower(btrim(v.a)) and coalesce(lower(btrim(s.area)),'')=coalesce(lower(btrim(v.c)),''));""")
    ins=skip=0
    if pf:
        prows=list(csv.DictReader(open(D+pf,encoding='utf-8-sig')))
        ids={r['store_name'].strip(): r['id'] for r in sql("select id,store_name from public.merchant_stores;")}
        today=datetime.date.today().isoformat(); vals=[]
        for r in prows:
            pn=(r.get('product_name') or '').strip(); price=num(r.get('price'))
            sid=ids.get((r.get('store_name') or '').strip())
            if not pn or price is None or not sid: skip+=1; continue
            cap=(r.get('price_date') or '')[:10]
            if not re.match(r'^\d{4}-\d{2}-\d{2}',cap): cap=today
            vals.append('('+','.join([q(sid),q(r.get('product_name')),q(r.get('brand')),q(r.get('size')),
                str(price),q(r.get('image_url')),q(r.get('source_url')),q(cap)+'::timestamptz',
                q(r.get('category')),q(r.get('subcategory')),q(r.get('color')),q(r.get('material')),
                q(r.get('availability')),q(r.get('post_url'))])+')')
        for i in range(0,len(vals),150):
            ch=vals[i:i+150]
            sql("""insert into public.store_offers
            (store_id,product_name_raw,brand,size,price_current,image_url,source_url,captured_at,category_raw,subcategory,color,material,availability,post_url,match_status)
            select v.a::uuid,v.b,v.c,v.d,v.e::numeric,v.f,v.g,v.h::timestamptz,v.i,v.j,v.k,v.l,v.m,v.n,'none'
            from (values """+','.join(ch)+""") as v(a,b,c,d,e,f,g,h,i,j,k,l,m,n);""")
            ins+=len(ch)
        sql("update public.merchant_stores s set products_status='priced' from (select distinct store_id from public.store_offers) o where o.store_id=s.id;")
    out.append({'batch':label,'stores_in_file':len(srows),'products_inserted':ins,'skipped':skip})
after=sql("select (select count(*) from merchant_stores) s, (select count(*) from store_offers) o;")
print(json.dumps({'before':before,'after':after,'batches':out},ensure_ascii=False,indent=1))
