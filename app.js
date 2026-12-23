(function(){
const C=CORE,LF=C.LF,M=V4MOD,V6=V6PART1,V6T=V6PART2,V64=V64MOD,PRO=V64PRO,$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const clone=x=>{if(x===undefined||x===null)return x;try{return JSON.parse(JSON.stringify(x));}catch(e){return Array.isArray(x)?x.slice():(typeof x==='object'?Object.assign({},x):x);}};

const BASE_CONT=[["01 · Действия",[1,2,3,5,6]],["02 · План",[7,8,9,10,55]],["03 · Финансы",[11,12,13,14,56,57]],["04 · Работа",[15,16,17,58,59]],["05 · Сквозная инфраструктура",[18,22]],["06 · Дом, быт и ремонт",[23,24,60]],["07 · Автомобиль",[25,26,61]],["08 · Личная жизнь и поездки",[19,20,21,62]],["09 · Питание",[27,28,29,49,50]],["10 · Фитнес и активность",[30,31,32,34,52,53,54]],["11 · Красота и уход",[33,51,63]],["12 · Здоровье и медицина",[35,64,65,66]],["13 · Развитие и знания",[36,37,38,39,40,67]],["14 · Видение и личная система",[41,42,43,44,45,46]],["15 · Духовное",[4,47,48]]];
const BASE_SCHEMA=clone(window.SCHEMA);
const BASE_PAGES=clone(window.PAGES);
const BASE_CV=clone(window.CHILD_VIEWS);

const THEMES={
  editorial:{label:'Editorial White (Pinterest)',bg:'#ffffff',side:'#faf9f7',card:'#ffffff',brownBg:'#f4f2ee',brown:'#7b8271',brownD:'#5a6152',ink:'#2c2a27',muted:'#726e68',inputBg:'#ffffff',hoverBg:'#f7f6f3',thBg:'#faf9f7',grpBg:'#f3f1ed',line:'#ece9e2',lineD:'#dcd7ce'},
  oatmilk:{label:'Oatmilk & Espresso',bg:'#f6f1e9',side:'#efe7da',card:'#fffdf9',brownBg:'#f2e8dc',brown:'#8b6b4e',brownD:'#6f523a',ink:'#3b2f2a',muted:'#7d6c5d',inputBg:'#ffffff',hoverBg:'#faf4ea',thBg:'#faf5ed',grpBg:'#f4ece0',line:'#e2d6c3',lineD:'#d3c3ac'},
  linen:{label:'Warm Linen',bg:'#f8f5f0',side:'#eee8df',card:'#ffffff',brownBg:'#f0e8dc',brown:'#7c6a58',brownD:'#5d4f41',ink:'#2f2a25',muted:'#786f65',inputBg:'#ffffff',hoverBg:'#f5f1ea',thBg:'#f7f4ee',grpBg:'#efe9df',line:'#e3ddd3',lineD:'#d1c8bb'},
  latte:{label:'Vanilla Latte',bg:'#faf6ef',side:'#f1e8db',card:'#ffffff',brownBg:'#f3e6d6',brown:'#a47551',brownD:'#82593a',ink:'#3a2d24',muted:'#857263',inputBg:'#ffffff',hoverBg:'#f8f1e6',thBg:'#f9f3ea',grpBg:'#f2e8da',line:'#e6d8c5',lineD:'#d6c2a8'},
  cappuccino:{label:'Cappuccino',bg:'#f3ece4',side:'#e8ddd1',card:'#fdfaf6',brownBg:'#eadccf',brown:'#7f5539',brownD:'#5e3d28',ink:'#33251d',muted:'#766255',inputBg:'#ffffff',hoverBg:'#f0e6db',thBg:'#f1e8de',grpBg:'#e9ddd0',line:'#dcccb9',lineD:'#cab49c'},
  sand:{label:'Desert Sand',bg:'#f7f2e7',side:'#ede3d0',card:'#fffdf8',brownBg:'#f0e2c8',brown:'#b08968',brownD:'#8c6849',ink:'#3d3126',muted:'#807060',inputBg:'#ffffff',hoverBg:'#f5ecd9',thBg:'#f6efe0',grpBg:'#eee3ce',line:'#e3d5bc',lineD:'#d2bfa0'},
  almond:{label:'Almond Cream',bg:'#f9f4ec',side:'#efe6d8',card:'#ffffff',brownBg:'#f1e5d3',brown:'#9c7a5b',brownD:'#7a5d42',ink:'#362c24',muted:'#7e7063',inputBg:'#ffffff',hoverBg:'#f6efe4',thBg:'#f7f0e6',grpBg:'#efe5d6',line:'#e4d7c5',lineD:'#d4c2aa'},
  honey:{label:'Soft Honey',bg:'#fbf7eb',side:'#f3ead3',card:'#fffef9',brownBg:'#f5e7c2',brown:'#b5842e',brownD:'#8f651d',ink:'#3b311e',muted:'#807256',inputBg:'#ffffff',hoverBg:'#f8f0da',thBg:'#f9f3e2',grpBg:'#f2e7cc',line:'#e6d8b8',lineD:'#d6c399'},
  terracotta:{label:'Warm Terracotta',bg:'#f9f2ee',side:'#f0e3dc',card:'#fffcfa',brownBg:'#f2dfd6',brown:'#b5654d',brownD:'#914b37',ink:'#3b2822',muted:'#80675f',inputBg:'#ffffff',hoverBg:'#f6e9e2',thBg:'#f7ece6',grpBg:'#efe0d8',line:'#e5cfc5',lineD:'#d6b9ac'},
  peach:{label:'Peach Silk',bg:'#fcf4ef',side:'#f5e5dc',card:'#ffffff',brownBg:'#f7e1d5',brown:'#c4785e',brownD:'#9e5a42',ink:'#3d2a23',muted:'#856a60',inputBg:'#ffffff',hoverBg:'#f9ebe3',thBg:'#faf0e9',grpBg:'#f4e3d9',line:'#ebd3c6',lineD:'#dcbeae'},
  apricot:{label:'Apricot Paper',bg:'#faf5ee',side:'#f2e6d8',card:'#fffdf9',brownBg:'#f5e3cc',brown:'#c2824b',brownD:'#9b6333',ink:'#3a2d22',muted:'#806e5e',inputBg:'#ffffff',hoverBg:'#f7ede0',thBg:'#f8f0e6',grpBg:'#f1e4d4',line:'#e6d4be',lineD:'#d7bfa2'},
  sage:{label:'Calm Sage',bg:'#f2f5f0',side:'#e5ece2',card:'#fdfefc',brownBg:'#e7efe4',brown:'#5c7a5f',brownD:'#466149',ink:'#29332a',muted:'#5f6e60',inputBg:'#ffffff',hoverBg:'#edf3eb',thBg:'#eef3ec',grpBg:'#e4ece1',line:'#d4e0d0',lineD:'#becdb9'},
  matcha:{label:'Matcha Milk',bg:'#f4f6ee',side:'#e8eddc',card:'#fdfef9',brownBg:'#e9efda',brown:'#6b844c',brownD:'#526837',ink:'#2b3322',muted:'#667258',inputBg:'#ffffff',hoverBg:'#eff3e6',thBg:'#f0f4e8',grpBg:'#e6ecd9',line:'#d6e0c5',lineD:'#c1cfab'},
  olive:{label:'Olive Studio',bg:'#f4f4ec',side:'#e8e8da',card:'#fefefa',brownBg:'#eae9d7',brown:'#757a49',brownD:'#5a5e34',ink:'#2e3022',muted:'#6c6e58',inputBg:'#ffffff',hoverBg:'#efefdf',thBg:'#f0f0e4',grpBg:'#e6e6d6',line:'#d8d8c2',lineD:'#c4c4a8'},
  mint:{label:'Fresh Mint',bg:'#f0f7f4',side:'#e1efe9',card:'#fcfffd',brownBg:'#dff0e8',brown:'#48856f',brownD:'#356856',ink:'#22332d',muted:'#5a736a',inputBg:'#ffffff',hoverBg:'#e9f4ef',thBg:'#ebf5f0',grpBg:'#e0eee8',line:'#cbe0d7',lineD:'#b3d0c4'},
  eucalyptus:{label:'Eucalyptus',bg:'#eff4f2',side:'#e1ebe7',card:'#fbfdfc',brownBg:'#e0ece8',brown:'#4f7970',brownD:'#3b5e56',ink:'#24322f',muted:'#5d706c',inputBg:'#ffffff',hoverBg:'#e8f1ee',thBg:'#eaf2ef',grpBg:'#dfe9e6',line:'#cddcd7',lineD:'#b6cbc4'},
  pistachio:{label:'Pistachio Cream',bg:'#f5f7f0',side:'#e9efe0',card:'#fefefa',brownBg:'#ebf1df',brown:'#738f59',brownD:'#587041',ink:'#2c3325',muted:'#67735c',inputBg:'#ffffff',hoverBg:'#f0f4e8',thBg:'#f1f5ea',grpBg:'#e7eee0',line:'#d8e2cb',lineD:'#c3d2b2'},
  blush:{label:'Dusty Rose',bg:'#faf3f4',side:'#f2e4e6',card:'#fffdfd',brownBg:'#f4e2e5',brown:'#a66370',brownD:'#844955',ink:'#38272b',muted:'#80686d',inputBg:'#ffffff',hoverBg:'#f7eaec',thBg:'#f8eef0',grpBg:'#f1e2e5',line:'#e6d1d5',lineD:'#d6bac0'},
  sakura:{label:'Sakura Mist',bg:'#fcf4f6',side:'#f6e6ea',card:'#ffffff',brownBg:'#f8e4e9',brown:'#bd6f82',brownD:'#995264',ink:'#3a282d',muted:'#856a71',inputBg:'#ffffff',hoverBg:'#faedf0',thBg:'#fbf0f3',grpBg:'#f5e4e9',line:'#ebd3da',lineD:'#dcbcc5'},
  mauve:{label:'Soft Mauve',bg:'#f7f3f6',side:'#ece4ea',card:'#fefcfd',brownBg:'#eee3eb',brown:'#8a6680',brownD:'#6b4b62',ink:'#322830',muted:'#766672',inputBg:'#ffffff',hoverBg:'#f3ebf1',thBg:'#f4edf2',grpBg:'#ebe2e9',line:'#dfd2dc',lineD:'#cbb9c7'},
  lavender:{label:'Lavender Cloud',bg:'#f5f3fa',side:'#e9e5f4',card:'#fdfcff',brownBg:'#ebe5f6',brown:'#74629c',brownD:'#59487d',ink:'#2d2838',muted:'#6d667d',inputBg:'#ffffff',hoverBg:'#f0ecf8',thBg:'#f2eff9',grpBg:'#e8e3f3',line:'#dad4eb',lineD:'#c5bce0'},
  lilac:{label:'Lilac Paper',bg:'#f7f4fb',side:'#ede6f5',card:'#ffffff',brownBg:'#efe6f7',brown:'#8869a6',brownD:'#6a4e85',ink:'#31283a',muted:'#736680',inputBg:'#ffffff',hoverBg:'#f3edf9',thBg:'#f4effa',grpBg:'#ece4f4',line:'#dfd5eb',lineD:'#cbbde0'},
  berry:{label:'Berry Cream',bg:'#f9f2f5',side:'#f0e3e8',card:'#fffcfd',brownBg:'#f2e0e7',brown:'#9e536d',brownD:'#7d3c53',ink:'#38252c',muted:'#7d636c',inputBg:'#ffffff',hoverBg:'#f6e9ee',thBg:'#f7edf1',grpBg:'#efe1e6',line:'#e4cfd7',lineD:'#d4b6c2'},
  nordic:{label:'Nordic Sky',bg:'#f2f5f8',side:'#e4ebf2',card:'#fcfdff',brownBg:'#e4edf6',brown:'#527394',brownD:'#3d5875',ink:'#242e38',muted:'#606e7d',inputBg:'#ffffff',hoverBg:'#ebf1f7',thBg:'#edf2f8',grpBg:'#e2eaf2',line:'#d1dce8',lineD:'#bac9da'},
  ocean:{label:'Calm Ocean',bg:'#f0f6f8',side:'#e0edf2',card:'#fbfeff',brownBg:'#dfeef3',brown:'#457b8c',brownD:'#315f6e',ink:'#213136',muted:'#5a7078',inputBg:'#ffffff',hoverBg:'#e8f2f5',thBg:'#eaf3f6',grpBg:'#dfecf0',line:'#cbe0e6',lineD:'#b2cfd8'},
  mist:{label:'Morning Mist',bg:'#f4f6f7',side:'#e7ecef',card:'#ffffff',brownBg:'#e8eef1',brown:'#5c717d',brownD:'#445661',ink:'#262f33',muted:'#637078',inputBg:'#ffffff',hoverBg:'#eef2f4',thBg:'#eff3f5',grpBg:'#e6ebee',line:'#d5dde2',lineD:'#bfc9d0'},
  denim:{label:'Soft Denim',bg:'#f3f5f9',side:'#e6eaf3',card:'#fdfeff',brownBg:'#e5ebf6',brown:'#536b96',brownD:'#3d5278',ink:'#252c3a',muted:'#616b80',inputBg:'#ffffff',hoverBg:'#eceff7',thBg:'#eef1f8',grpBg:'#e4e9f2',line:'#d3dceb',lineD:'#bcc8de'},
  graphite:{label:'Soft Graphite',bg:'#f3f3f1',side:'#e7e7e4',card:'#ffffff',brownBg:'#e9e8e5',brown:'#4f5359',brownD:'#35383d',ink:'#232629',muted:'#666b70',inputBg:'#ffffff',hoverBg:'#f0f0ed',thBg:'#f2f2ef',grpBg:'#e8e8e5',line:'#dcdcd8',lineD:'#c7c7c2'},
  paper:{label:'Pure Paper',bg:'#fafafa',side:'#f2f2f2',card:'#ffffff',brownBg:'#efefef',brown:'#3f3f46',brownD:'#27272a',ink:'#18181b',muted:'#71717a',inputBg:'#ffffff',hoverBg:'#f4f4f5',thBg:'#f6f6f7',grpBg:'#ededee',line:'#e4e4e7',lineD:'#d4d4d8'},
  dark:{dark:true,label:'🌙 Espresso Dark',bg:'#1b1714',side:'#231e1a',card:'#27211d',brownBg:'#332922',brown:'#b98c66',brownD:'#d6a77e',ink:'#efe6dc',muted:'#b3a395',inputBg:'#1f1a17',hoverBg:'#312822',thBg:'#2d2520',grpBg:'#352b24',line:'#3a3029',lineD:'#4b3e35'},
  dark_obsidian:{dark:true,label:'🌙 Obsidian Ink',bg:'#131417',side:'#1a1c21',card:'#1f2228',brownBg:'#2a2e38',brown:'#8fa3c4',brownD:'#aec2e3',ink:'#e9edf5',muted:'#9ca5b5',inputBg:'#16181d',hoverBg:'#262a33',thBg:'#232730',grpBg:'#292d38',line:'#2e333e',lineD:'#3e4554'},
  dark_forest:{dark:true,label:'🌙 Deep Forest',bg:'#141a16',side:'#1b231e',card:'#202923',brownBg:'#2a372e',brown:'#7fa884',brownD:'#9ec7a3',ink:'#e6efe7',muted:'#99ad9c',inputBg:'#171e19',hoverBg:'#27332b',thBg:'#242f28',grpBg:'#2b382f',line:'#303d34',lineD:'#405245'},
  dark_plum:{dark:true,label:'🌙 Velvet Plum',bg:'#1a151c',side:'#231c26',card:'#29212d',brownBg:'#372b3d',brown:'#b889ad',brownD:'#d4a5c9',ink:'#f1e8f2',muted:'#b09eb3',inputBg:'#1e1821',hoverBg:'#332838',thBg:'#2f2533',grpBg:'#382c3d',line:'#3f3245',lineD:'#524259'},
  dark_ocean:{dark:true,label:'🌙 Midnight Ocean',bg:'#12191e',side:'#182229',card:'#1d2931',brownBg:'#253642',brown:'#6da8ba',brownD:'#8ec7d9',ink:'#e6f0f3',muted:'#94abb3',inputBg:'#151d23',hoverBg:'#23323c',thBg:'#202e37',grpBg:'#273842',line:'#2c3d48',lineD:'#3b515f'},
  dark_mocha:{dark:true,label:'🌙 Warm Mocha',bg:'#1e1916',side:'#28211d',card:'#2e2621',brownBg:'#3c3028',brown:'#c7956d',brownD:'#e0b089',ink:'#f2e9e1',muted:'#b8a596',inputBg:'#221c19',hoverBg:'#382e27',thBg:'#342a24',grpBg:'#3d312a',line:'#44372f',lineD:'#57473d'},
  dark_slate:{dark:true,label:'🌙 Charcoal Slate',bg:'#18191b',side:'#202225',card:'#26282c',brownBg:'#32353b',brown:'#9ba3ad',brownD:'#bcc4ce',ink:'#eceef0',muted:'#a0a6ae',inputBg:'#1c1e21',hoverBg:'#2f3237',thBg:'#2b2e33',grpBg:'#33363c',line:'#383c42',lineD:'#494e56'},
  dark_rose:{dark:true,label:'🌙 Noir Rose',bg:'#1c1517',side:'#261c1f',card:'#2d2125',brownBg:'#3c2b30',brown:'#c48594',brownD:'#dea1b0',ink:'#f3e8eb',muted:'#b59ca3',inputBg:'#21181b',hoverBg:'#37282c',thBg:'#332529',grpBg:'#3d2c31',line:'#453338',lineD:'#594249'}
};
const COVERS={'':'Без обложки','preset:travertine':'🏛 Травертин и арки','preset:botanical':'🌿 Ботаника','preset:oatmilk':'☕ Oatmilk','preset:linen':'🌾 Лён','preset:sage':'🍃 Шалфей','preset:sand':'🏜 Песок','preset:sunset':'🌅 Терракота','preset:espresso':'🤎 Эспрессо','preset:midnight':'🌙 Тёмная арка'};
const EMOJIS=['🥥','🤍','🤎','🌿','🪙','🌾','🧴','🧘‍♀️','🩺','🏡','🚗','🐾','🌷','🛍️','🏛️','📚','⏳','🌙','⚙️','📅','🧺','🕰️','📖','🍵','💼','🎯','🚀','💡','✨','🔔','⭐','🕊️','🌸','☕','🕯️','🥗','💪','💊','✈️','🎁','📋','💳','🔑','🗂️','🧠','✅','⚡','🔥'];
const PROP_TYPES=[['title','Название (Title)'],['text','Текст'],['number','Число'],['checkbox','Галочка'],['select','Список (1)'],['multi_select','Мультивыбор'],['status','Статус (3 группы)'],['date','Дата'],['url','Ссылка (URL)'],['phone_number','Телефон'],['email','Email'],['unique_id','Автономер (Unique ID)'],['file','Файл / Фото'],['relation','Связь (Relation)'],['rollup','Сводка (Rollup)'],['formula','Формула'],['button','Кнопка-действие'],['person','Пользователь (Person)'],['place','Место / Адрес (Place)'],['created_time','Дата создания'],['created_by','Автор создания'],['last_edited_time','Дата изменения'],['last_edited_by','Последний редактор']];
const VIS_OPTS=[['Pinned','Закреплено (Pinned)'],['Show','Видно (Show)'],['HWE','Если не пусто (HWE)'],['Hide','Скрыто (Hide)']];
const COLOR_OPTS=[['brown','Коричневый'],['green','Зелёный'],['blue','Синий'],['yellow','Жёлтый'],['gray','Серый'],['default','Нейтральный']];
const AGG_OPTS=[['show_original','Показать как есть'],['count','Количество'],['sum','Сумма'],['max','Максимум'],['min','Минимум'],['earliest_date','Самая ранняя дата'],['latest_date','Самая поздняя дата'],['show_unique','Уникальные']];
const BUILTIN_FILTERS=[['','— Без фильтра —'],['mit','Главный фокус (MIT)'],['today_open','Сегодня (не закрыто)'],['today_or_overdue','Сегодня + просрочено'],['overdue_tasks','Не успелось (просроченные задачи)'],['done_today','Сделано сегодня'],['done_week','Сделано за неделю'],['week_open','Эта неделя (открыто)'],['open','Все открытые'],['not_cancelled','Не отменено'],['no_date_open','Без даты (открыто)'],['in_progress','В работе'],['done','Завершено'],['routine_today','Актуально сегодня? (рутины/уход)'],['active_cb','Активно ✓'],['inactive_cb','Не активно'],['inbox_open','Входящие (не разобрано)'],['inbox_done','Входящие (архив)'],['bday_14','ДР ≤ 14 дней'],['bday_30','ДР ≤ 30 дней'],['bday_60','ДР ≤ 60 дней'],['evening_log','Вечерние итоги'],['decisions','Решения и протоколы'],['core_spheres','Сферы Core'],['ideas_active','Идеи (Мысль / Зреет)'],['ideas_done','Идеи (Внедрено)'],['unpaid','Дебиторка (остаток > 0)'],['work_tasks','Задачи по заявкам'],['work_calls','Созвоны по заявкам'],['work_people','Коллеги и партнёры'],['work_docs','Рабочие документы'],['radar_docs','Радар: документы ≤30 дн.'],['radar_warranty','Радар: гарантии 🟠'],['radar_car','Радар: ТО авто'],['radar_subs','Радар: подписки ≤7 дн.'],['radar_courses','Радар: курсы БАД'],['active_acc','Активные счета'],['budget_cur','Бюджеты текущего месяца'],['subs_active','Активные подписки'],['ops_month','Операции за этот месяц'],['ops_plan','Плановые операции'],['ops_err','Ошибки в операциях'],['debts_active','Активные долги'],['kitchen_low','Запасы кухни (пополнить)'],['freezer','Морозилка'],['fav_recipe','Любимые рецепты'],['fast_recipe','Рецепты до 20 мин'],['freeze_recipe','В заморозку'],['care_morning','Уход: утро'],['care_evening','Уход: вечер'],['wardrobe','Гардероб'],['not_wardrobe','Не гардероб'],['outfits','Образы'],['moodboard','Мудборд'],['buy_wardrobe','Докупить гардероб'],['prog_active','Активная программа тренировок'],['courses_active','Активные курсы БАД'],['health_open','Здоровье: на контроле'],['bio_out','Биомаркеры вне референса'],['med_docs','Меддокументы'],['doctors','Врачи'],['car_docs','Документы авто'],['car_buy','Автозапчасти'],['cat_buy','Покупки: кошка'],['cat_tasks','Задачи: кошка'],['cat_docs','Документы: кошка'],['gift_ideas','Идеи подарков'],['gift_buy','Купить в подарок'],['trips','Поездки'],['buy_open','Нужно купить'],['buy_pvz','Заказано / ПВЗ'],['buy_done','Куплено (архив)'],['wish_open','Хочу (вишлист)'],['has_exp','Есть срок действия'],['root_topics','Корневые темы знаний'],['learning_active','В процессе (обучение/контент)'],['books','Книги'],['movies','Кино и сериалы'],['lessons_open','Открытые уроки'],['fav_note','Избранные заметки'],['psy_open','Темы психолога (открыто)'],['six_m','6 Months Challenge'],['rev_6m','Обзоры 6 Months'],['rev_week','Обзоры недель'],['sura_active','Суры в работе'],['dua_fav','Избранные дуа'],['amal_open','Шаги Амаля'],['tafsir','Тафсир / Тадаббур'],['val_active','Активные ценности'],['vis_active','Актуальное видение']];

const DEFAULT_AUTO_RULES=[
  {id:'ar1',name:'Задача завершена → проставить дату завершения',enabled:true,trigger:'on_change',b:1,prop:'Статус',val:'Завершено',action:'edit_self',setProp:'Завершено',setVal:'$NOW'},
  {id:'ar2',name:'Урок изучен → проставить дату изучения',enabled:true,trigger:'on_change',b:67,prop:'Статус',val:'Изучено',action:'edit_self',setProp:'Дата изучения',setVal:'$TODAY'},
  {id:'ar3',name:'Покупка куплена → создать Расход в №11',enabled:false,trigger:'on_change',b:18,prop:'Статус',val:'Куплено',action:'create_record',targetBase:11,createVals:{'Название':'$TITLE','Тип операции':'Расход','Статус':'Проведено','Сумма':'$PROP:Плановая цена','Покупка':'$SELF','Дата':'$NOW'}}
];
const DEFAULT_SYNC_BLOCKS={
  min_day:{id:'min_day',title:'🛡️ Несгораемый минимум сложного дня',style:'brown',text:'1) **Ибадат:** 5 намазов + азкары + 3 аята.\n2) **Тело:** сон 7 ч + вода + 15 мин разминки.\n3) **Дело:** 1 главный шаг по цели дня.\n*Остальное в этот день можно не открывать.*'}
};

let CONT=clone(BASE_CONT);
let P_MAP=Object.fromEntries(PAGES.map(p=>[p.id,p]));
let APP_CFG={icon:'🥥',title:'Life OS',subtitle:'',font:'Georgia,"Times New Roman",serif',fs:'14px',theme:clone(THEMES.oatmilk),darkMode:false,savedLightTheme:clone(THEMES.oatmilk),bgImage:'',bgOpacity:0.80,bgBlur:0,glassCards:true,pinHash:'',lockedPages:[],lockedBases:[],kbju:{kcal:1250,p:90,f:45,c:120},prayerCity:'Москва',prayerGeo:null,simpleMode:false,browserNotif:false,bankRules:[],ui:clone(V64.DEFAULT_UI_STYLE),darkTheme:clone(THEMES.dark),deviceUI:{},stylePresets:[],favorites:[],pageOrder:[],hiddenPages:[],contours:clone(BASE_CONT)};
let AUTO_RULES=clone(DEFAULT_AUTO_RULES);
let SYNC_BLOCKS=clone(DEFAULT_SYNC_BLOCKS);
let RECUR_RULES=[];

const st={view:'page',page:'P0',b:1,open:null,peekMode:'side',bodyMode:'preview',recTab:'all',q:'',tabs:{},calOff:0,calMode:'month',tlOff:0,tlScale:'month',showAllCols:{},searchTimer:null,
  sort:{},bmode:'table',blimit:50,expGrp:{'P1':true,'P4':false,'P8':true},
  sideOpen:false,panelRenderTimer:null,vbarOpen:{},vSearch:{},vFilter:{},bulkSel:{},dragRec:null,slashPop:null,
  subExp:{},colW:{},tblWrap:{},tblFreeze:{},vLimit:{},gflt:{},layoutMode:false,quietMode:false,pinUnlocked:{},pinBuf:'',pMult:1,hmSrc:'tonus',dragBlkIdx:null};

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL={brown:'brown',green:'green',blue:'blue',yellow:'yellow',gray:'gray',default:'gray'};
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>{const n=new Date();return n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate())};
const nowISO=()=>{const n=new Date();return todayISO()+'T'+pad(n.getHours())+':'+pad(n.getMinutes())};
const todayD=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const dstr=d=>d&&!isNaN(d)?pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear()+((d.getHours()||d.getMinutes())?' '+pad(d.getHours())+':'+pad(d.getMinutes()):''):'';
const titleProp=n=>C.props(n).find(x=>x.type=='title');
const title=r=>{if(!r||r.b<=0)return'';const p=titleProp(r.b);return (p&&r.v[p.name])||'Без названия'};
const userRecords=()=>Object.values(C.DB.rec).filter(r=>r&&r.b>0&&!(r.v&&r.v._trashed));
const ruPlural=(n,a,b,c)=>{n=Math.abs(n)%100;const n1=n%10;if(n>10&&n<20)return c;if(n1>1&&n1<5)return b;if(n1==1)return a;return c};

function toast(msg,cls=''){
 const box=$('#toasts');if(!box)return;
 const el=document.createElement('div');el.className='toast '+cls;el.textContent=msg;
 box.appendChild(el);setTimeout(()=>el.remove(),3000);
}
function sanitizeHtml(raw){
 if(!raw)return'';
 try{
  const doc=new DOMParser().parseFromString('<div>'+String(raw)+'</div>','text/html');
  const rootEl=doc.body.firstChild;
  if(!rootEl)return'';
  const BLOCKED=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','INPUT','BUTTON','SELECT','TEXTAREA','LINK','META','BASE','NOSCRIPT']);
  const ALLOWED_TAGS=new Set(['DIV','SPAN','P','BR','HR','B','STRONG','I','EM','U','S','DEL','SMALL','MARK','CODE','PRE','BLOCKQUOTE','H1','H2','H3','H4','UL','OL','LI','A','IMG','TABLE','THEAD','TBODY','TR','TH','TD']);
  const ALLOWED_ATTR=new Set(['class','title','href','target','rel','src','alt','colspan','rowspan']);
  const walk=node=>{
   const kids=Array.from(node.childNodes);
   for(const ch of kids){
    if(ch.nodeType===8){ch.remove();continue;}
    if(ch.nodeType!==1)continue;
    const tag=ch.tagName.toUpperCase();
    if(BLOCKED.has(tag)){ch.remove();continue;}
    if(!ALLOWED_TAGS.has(tag)){
     const txt=doc.createTextNode(ch.textContent||'');
     ch.replaceWith(txt);continue;
    }
    for(const attr of Array.from(ch.attributes)){
     const nm=attr.name.toLowerCase(),val=String(attr.value||'').trim();
     if(!ALLOWED_ATTR.has(nm)||nm.startsWith('on')){ch.removeAttribute(attr.name);continue;}
     if((nm==='href'||nm==='src')&&val){
      const low=val.replace(/[\s\u0000-\u001f]+/g,'').toLowerCase();
      if(low.startsWith('javascript:')||low.startsWith('vbscript:')||(low.startsWith('data:')&&!low.startsWith('data:image/'))){
       ch.removeAttribute(attr.name);
      }
     }
    }
    if(tag==='A'&&ch.getAttribute('target')==='_blank')ch.setAttribute('rel','noopener noreferrer');
    walk(ch);
   }
  };
  walk(rootEl);
  return rootEl.innerHTML;
 }catch(e){return esc(raw);}
}
async function verifyAndUpgradePin(pin){
 if(!APP_CFG.pinHash)return false;
 if(V6.verifyPin){
  const res=await V6.verifyPin(pin,APP_CFG.pinHash);
  if(res.ok&&res.needsUpgrade&&V6.hashPinSecure){
   try{APP_CFG.pinHash=await V6.hashPinSecure(pin);saveAppMeta();save();}catch(e){}
  }
  return !!res.ok;
 }
 return V6.hashPin(pin)===APP_CFG.pinHash;
}
function fmtMiniText(txt){
 if(!txt)return'';
 let h=esc(txt);
 h=h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>');
 h=h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
 return h.replace(/\n/g,'<br>');
}
function stripHtmlToText(html){
 const d=document.createElement('div');
 d.innerHTML=String(html||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|blockquote)>/gi,'\n');
 return (d.textContent||'').replace(/\n{3,}/g,'\n\n').trim();
}

// === META LAYER ===
const SHEET_VAL_LIMIT=46000;
function saveMetaRec(id,b,baseName,metaTitle,vObj){
 const sz=JSON.stringify(vObj).length;
 if(sz>SHEET_VAL_LIMIT){toast('Слишком большой размер настройки ('+sz+' > 46 000 симв.)','err');return false}
 C.setMeta(id,b,baseName,metaTitle,vObj);return true;
}
function saveBaseMeta(bnum){const b=window.SCHEMA[String(bnum)];if(!b)return false;const clean=clone(b);(clean.props||[]).forEach(p=>delete p.__b);return saveMetaRec('__meta_base_'+bnum,-1,'_SCHEMA_BASE','№'+bnum+' '+b.name,{base:clean})}
function savePageMeta(pid){const p=window.PAGES.find(x=>x.id==pid);if(!p)return false;if(window.LIFEOS_EXT_EDITOR&&LIFEOS_EXT_EDITOR.recordPageVersion)LIFEOS_EXT_EDITOR.recordPageVersion(p,'Сохранение');return saveMetaRec('__meta_page_'+pid,-2,'_SCHEMA_PAGE',p.id+' '+p.title,{page:clone(p)})}
function saveAppMeta(){return saveMetaRec('__meta_app__',-3,'_APP_CFG',APP_CFG.title||'App Config',clone(APP_CFG))}
function saveCVMeta(bnum){return saveMetaRec('__meta_cv_'+bnum,-4,'_CHILD_VIEWS','Вложенные виды №'+bnum,{views:clone(window.CHILD_VIEWS[String(bnum)]||[])})}
function saveAutoMeta(){return saveMetaRec('__meta_auto__',-5,'_AUTOMATIONS','Автоматизации',{rules:clone(AUTO_RULES)})}
function saveSyncMeta(){return saveMetaRec('__meta_sync__',-6,'_SYNCED_BLOCKS','Синхроблоки',{blocks:clone(SYNC_BLOCKS)})}
function saveRecurMeta(){return saveMetaRec('__meta_recur__',-7,'_RECURRING','Повторяющиеся шаблоны',{rules:clone(RECUR_RULES)})}

function applyTheme(){
 if(V64&&typeof V64.applyAppearance=='function')V64.applyAppearance(APP_CFG,THEMES);
 document.title=(APP_CFG.icon||'🥥')+' '+(APP_CFG.title||'Life OS');
 applyBg();
}
window._v64ReapplyTheme=applyTheme;
function applyBg(pageObj){
 const p=pageObj||(st.view=='page'?P_MAP[st.page]:null);
 const raw=(p&&p.pageBg)||APP_CFG.bgImage||'';
 const bgEl=$('#bg-layer'),rs=document.documentElement.style;
 if(bgEl){
  const u=M.imgUrl(raw)||raw;
  if(u&&/^https?:\/\/|^data:image\//.test(u)){
   bgEl.style.backgroundImage=`url('${u.replace(/'/g,"\\'")}')`;
   document.body.classList.add('has-bg');
   document.body.classList.toggle('glass',APP_CFG.glassCards!==false);
   rs.setProperty('--veil-op',String(APP_CFG.bgOpacity!=null?APP_CFG.bgOpacity:0.80));
   rs.setProperty('--bg-blur',(Number(APP_CFG.bgBlur)||0)+'px');
  }else{
   bgEl.style.backgroundImage='none';
   document.body.classList.remove('has-bg','glass');
   rs.setProperty('--veil-op','1');
   rs.setProperty('--bg-blur','0px');
  }
 }
}

function applyMeta(){
 const newSchema=clone(BASE_SCHEMA),pageMap={},newCV=clone(BASE_CV);
 BASE_PAGES.forEach(p=>pageMap[p.id]=clone(p));
 let cfg={icon:'🥥',title:'Life OS',subtitle:'',font:'Georgia,"Times New Roman",serif',fs:'14px',theme:clone(THEMES.oatmilk),darkTheme:clone(THEMES.dark),darkMode:false,savedLightTheme:clone(THEMES.oatmilk),bgImage:'',bgOpacity:0.80,bgBlur:0,glassCards:true,pinHash:'',lockedPages:[],kbju:{kcal:1250,p:90,f:45,c:120},prayerCity:'Москва',prayerGeo:null,simpleMode:false,browserNotif:false,bankRules:[],ui:clone(V64.DEFAULT_UI_STYLE),deviceUI:{},stylePresets:[],favorites:[],pageOrder:[],hiddenPages:[],contours:clone(BASE_CONT)};
 let rules=clone(DEFAULT_AUTO_RULES),syncs=clone(DEFAULT_SYNC_BLOCKS),recurs=[];

 Object.values(C.DB.rec).forEach(r=>{
  if(!r||r.b>=0)return;
  if(r.b==-3&&r.id=='__meta_app__'&&r.v)cfg={...cfg,...clone(r.v),theme:{...THEMES.oatmilk,...(r.v.theme||{})},darkTheme:{...THEMES.dark,...(r.v.darkTheme||{})},ui:{...clone(V64.DEFAULT_UI_STYLE),...(r.v.ui||{})},deviceUI:clone(r.v.deviceUI||{}),stylePresets:Array.isArray(r.v.stylePresets)?clone(r.v.stylePresets):[]};
  else if(r.b==-1&&r.v&&r.v.base&&r.v.base.num!=null)newSchema[String(r.v.base.num)]=clone(r.v.base);
  else if(r.b==-2&&r.v&&r.v.page&&r.v.page.id)pageMap[r.v.page.id]=clone(r.v.page);
  else if(r.b==-4&&r.id.startsWith('__meta_cv_')&&r.v&&Array.isArray(r.v.views))newCV[r.id.replace('__meta_cv_','')]=clone(r.v.views);
  else if(r.b==-5&&r.id=='__meta_auto__'&&r.v&&Array.isArray(r.v.rules))rules=clone(r.v.rules);
  else if(r.b==-6&&r.id=='__meta_sync__'&&r.v&&r.v.blocks)syncs={...syncs,...clone(r.v.blocks)};
  else if(r.b==-7&&r.id=='__meta_recur__'&&r.v&&Array.isArray(r.v.rules))recurs=clone(r.v.rules);
 });

 const allIds=Object.keys(pageMap),ord=(cfg.pageOrder||[]).filter(id=>pageMap[id]);
 allIds.forEach(id=>{if(!ord.includes(id))ord.push(id)});
 const orderedPages=ord.map(id=>pageMap[id]);

 const newCont=clone((cfg.contours&&cfg.contours.length)?cfg.contours:BASE_CONT);
 const seen=new Set();newCont.forEach(([,arr])=>arr.forEach(n=>seen.add(+n)));
 Object.keys(newSchema).map(Number).sort((a,b)=>a-b).forEach(n=>{
  if(!seen.has(n)){if(!newCont.length)newCont.push(['Пользовательские базы',[]]);newCont[newCont.length-1][1].push(n)}
 });
 newCont.forEach(c=>{c[1]=c[1].filter(n=>!!newSchema[String(n)])});

 window.SCHEMA=newSchema;window.PAGES=orderedPages;window.CHILD_VIEWS=newCV;
 CONT=newCont;APP_CFG=cfg;AUTO_RULES=rules;SYNC_BLOCKS=syncs;RECUR_RULES=recurs;
 P_MAP=Object.fromEntries(PAGES.map(p=>[p.id,p]));
 C.init();C.inval();applyTheme();

 if(st.view=='page'&&!P_MAP[st.page])st.page=PAGES[0]?PAGES[0].id:'P0';
 if(st.view=='base'&&!C.base(st.b)){st.view='page';st.page=PAGES[0]?PAGES[0].id:'P0'}
}

function getSubtitle(){
 if(APP_CFG.subtitle&&APP_CFG.subtitle.trim())return APP_CFG.subtitle.trim();
 const np=PAGES.filter(p=>!(APP_CFG.hiddenPages||[]).includes(p.id)).length;
 const nb=Object.keys(C.S()).length;
 const nf=Object.values(C.S()).reduce((s,b)=>s+b.props.filter(p=>p.type=='formula').length,0);
 return `${np} ${ruPlural(np,'страница','страницы','страниц')} · ${nb} ${ruPlural(nb,'база','базы','баз')} · ${nf} ${ruPlural(nf,'формула','формулы','формул')}`;
}

function addCustomOpt(bn,pn,nm){
 nm=String(nm||'').trim();if(!nm)return;
 const p=C.pdef(bn,pn);if(!p||!Array.isArray(p.opts))return;
 if(!p.opts.some(o=>o.name==nm)){p.opts.push({name:nm,color:'gray'});saveBaseMeta(bn)}
}

function optColor(p,name){let o=p.opts;if(!o)return'gray';if(Array.isArray(o)){const x=o.find(x=>x.name==name);return x&&COL[x.color]||'gray'}for(const g of Object.values(o.status||{})){const x=g.find(x=>x[0]==name);if(x)return COL[x[1]]||'gray'}return'gray'}
function isPctProp(p){return p&&p.type=='formula'&&/(%|Прогресс)/.test(p.name)&&!/(Контроль|Индикатор|Шкала)/.test(p.name)}
function isSumProp(p){return p&&(p.type=='number'||(p.type=='formula'&&/(расход|доход|стоимость|остаток|бюджет|поток|тоннаж|факт|план|цена|оплачено|к оплате|минут)/i.test(p.name)))&&!/(%|id|номер|порядок|год|срок|дн\.|месяц|ставк|rpe|интервал|возраст|ккал на|на 100|референс)/i.test(p.name)}
function getCardImg(r){
 if(r&&r.v&&r.v._cover){const u=M.imgUrl(r.v._cover)||r.v._cover;if(u)return u}
 const fprops=C.props(r.b).filter(p=>p.type=='file'||p.type=='files');
 for(const p of fprops){const fs=V6.parseFiles(r.v[p.name]);for(const fi of fs){const u=M.imgUrl(fi.url);if(u)return u}}
 return'';
}

function show(r,p,inline=false){
 if(!p||!r)return'';
 const v=C.get(r,p.name);
 switch(p.type){
  case'checkbox':return inline?`<input type="checkbox" class="icb" data-chk="${r.id}|${esc(p.name)}" ${v?'checked':''}>`:(v?'✓':'');
  case'date':case'created_time':case'last_edited_time':return dstr(v)+(v&&v.end?' → '+dstr(v.end):'');
  case'select':case'status':return v?`<span class="chip ${optColor(p,v)}">${esc(v)}</span>`:'';
  case'multi_select':return(v||[]).map(x=>`<span class="chip ${optColor(p,x)}">${esc(x)}</span>`).join('');
  case'relation':return(v||[]).map(x=>`<span class="chip rel" data-open="${x.id}">${esc(title(C.DB.rec[x.id]))}</span>`).join('');
  case'button':return`<button class="btn" data-rbtn="${r.id}|${esc(p.name)}">${esc(p.name)}</button>`;
  case'formula':case'rollup':
   if(v&&typeof v=='object'&&v.__styled)return M.renderStyledFormula(v,esc);
   if(v&&typeof v=='object'&&v.__link)return v.url?`<a href="${esc(v.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">🔗 ${esc(v.text||v.url)}</a>`:esc(v.text||'');
   if(v instanceof Date)return dstr(v);
   if(v===true)return'✓';
   if(v===false||v==null)return'';
   if(Array.isArray(v))return esc(v.map(x=>x instanceof Date?dstr(x):x&&x.id?title(C.DB.rec[x.id]):x).join(', '));
   if(typeof v=='number'&&isPctProp(p)){
    const pct=v>0&&v<=1&&p.name=='Прогресс контента'?Math.round(v*100):Math.round(v);
    if(!isFinite(pct))return'—';
    const w=Math.max(0,Math.min(100,pct));
    return`<span class="pbar-w"><span class="pbar"><i style="width:${w}%"></i></span><span>${pct}%</span></span>`;
   }
   return esc(LF.fmt(v));
  case'number':return v==null?'':esc(typeof v=='number'?+v.toFixed(2):v);
  case'url':return v?`<a href="${esc(v)}" target="_blank" onclick="event.stopPropagation()">🔗 ссылка</a>`:'';
  case'email':return v?`<a href="mailto:${esc(v)}" onclick="event.stopPropagation()">✉️ ${esc(v)}</a>`:'';
  case'unique_id':return v?`<code class="rb-code">${esc(v)}</code>`:'';
  case'person':return v?`<span class="chip">👤 ${esc(v)}</span>`:'';
  case'place':return v?`<a href="https://maps.google.com/?q=${encodeURIComponent(v)}" target="_blank" onclick="event.stopPropagation()">📍 ${esc(v)}</a>`:'';
  case'created_by':case'last_edited_by':return`<span class="cnt">👤 ${esc(v||'Я')}</span>`;
  case'file':case'files':{
   const fs=V6.parseFiles(v);if(!fs.length)return'';
   if(fs.length>1)return`<span class="chip">📎 ${fs.length} файл.</span>`;
   const u=fs[0].url,iu=M.imgUrl(u);
   if(iu)return`<a href="${esc(u)}" target="_blank" onclick="event.stopPropagation()">🖼 фото</a>`;
   return/^https?:\/\//.test(u)?`<a href="${esc(u)}" target="_blank" onclick="event.stopPropagation()">📎 файл</a>`:esc(u);
  }
  default:return esc(v);
 }
}

function sameDay(d1,d2){return d1&&d2&&d1.getFullYear()==d2.getFullYear()&&d1.getMonth()==d2.getMonth()&&d1.getDate()==d2.getDate()}
function diffDays(d){if(!d)return null;const ua=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),n=todayD(),ub=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate());return Math.round((ua-ub)/864e5)}

function evalRule(r,rule){
 if(!rule||!rule.prop||!rule.op)return true;
 const v=C.get(r,rule.prop),target=rule.val??'';
 const s=v instanceof Date?dstr(v):Array.isArray(v)?v.map(x=>x&&x.id?title(C.DB.rec[x.id]):String(x)).join(', '):(v&&v.__styled?v.text:(v==null?'':String(v)));
 const sl=s.toLowerCase(),tl=String(target).toLowerCase();
 switch(rule.op){
  case'eq':return s==String(target)||sl==tl;
  case'neq':return s!=String(target)&&sl!=tl;
  case'contains':return sl.includes(tl);
  case'ncontains':return !sl.includes(tl);
  case'empty':return LF.isE(v)||v===false;
  case'nempty':return !LF.isE(v)&&v!==false;
  case'checked':return v===true;
  case'unchecked':return !v;
  case'gt':return Number(v)>Number(target);
  case'gte':return Number(v)>=Number(target);
  case'lt':return Number(v)<Number(target);
  case'lte':return Number(v)<=Number(target);
  case'is_today':return v instanceof Date&&sameDay(v,todayD());
  case'is_past':return v instanceof Date&&diffDays(v)<0;
  case'is_future':return v instanceof Date&&diffDays(v)>0;
  case'before_date':{if(!(v instanceof Date))return false;const td=new Date(String(target).slice(0,10)+'T00:00:00');return !isNaN(td)&&v<td;}
  case'after_date':{if(!(v instanceof Date))return false;const td=new Date(String(target).slice(0,10)+'T23:59:59');return !isNaN(td)&&v>td;}
  case'in_range':{if(!(v instanceof Date))return false;const[a,b]=String(target||'').split('..');const d1=a?new Date(a.trim()+'T00:00:00'):null,d2=b?new Date(b.trim()+'T23:59:59'):null;return(!d1||isNaN(d1)||v>=d1)&&(!d2||isNaN(d2)||v<=d2);}
  case'rel_date':{if(!(v instanceof Date))return false;const df=diffDays(v);const m=String(target||'today').toLowerCase();if(m==='today')return df===0;if(m==='yesterday')return df===-1;if(m==='tomorrow')return df===1;if(m==='past_7d')return df>=-7&&df<=0;if(m==='next_7d')return df>=0&&df<=7;if(m==='this_month'){const n=todayD();return v.getFullYear()===n.getFullYear()&&v.getMonth()===n.getMonth();}return df===0;}
  case'any_tag':{const tags=String(target||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);const arr=(Array.isArray(v)?v:[s]).map(x=>String(x).toLowerCase());return tags.some(tg=>arr.includes(tg));}
  case'all_tags':{const tags=String(target||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);const arr=(Array.isArray(v)?v:[s]).map(x=>String(x).toLowerCase());return tags.every(tg=>arr.includes(tg));}
  case'rel_contains':{const arr=Array.isArray(v)?v:[];return arr.some(x=>String(x&&x.id?title(C.DB.rec[x.id]):x).toLowerCase().includes(tl));}
  default:return true;
 }
}


function evalNestedFilter(r,rule){
 if(!rule||typeof rule!='object')return true;
 if(Array.isArray(rule.rules)&&rule.rules.length){
  const mode=(rule.op||'and').toLowerCase();
  return mode==='or'?rule.rules.some(x=>evalNestedFilter(r,x)):rule.rules.every(x=>evalNestedFilter(r,x));
 }
 if(rule.relProp&&rule.subRule){
  const relIds=Array.isArray(r.v&&r.v[rule.relProp])?r.v[rule.relProp]:[];
  if(!relIds.length)return false;
  const targets=relIds.map(id=>C.DB.rec[id]).filter(x=>x&&!(x.v&&x.v._trashed));
  if(!targets.length)return false;
  const mode=(rule.relMode||'some').toLowerCase();
  if(mode==='all')return targets.every(tr=>evalNestedFilter(tr,rule.subRule));
  if(mode==='none')return !targets.some(tr=>evalNestedFilter(tr,rule.subRule));
  return targets.some(tr=>evalNestedFilter(tr,rule.subRule));
 }
 return evalRule(r,rule);
}


function bulkApplyProps(ids,updates,opts){
 opts=opts||{};
 const list=Array.isArray(ids)?ids:[];
 if(!list.length||!updates||typeof updates!='object')return 0;
 C.snap('Массовое изменение ('+list.length+' зап.)');
 let cnt=0;
 list.forEach(id=>{
  const r=C.DB.rec[id];if(!r||r.b<=0)return;
  Object.entries(updates).forEach(([k,v])=>{if(C.pdef(r.b,k))C.setv(r,k,v,{noSnap:true});});
  cnt++;
 });
 if(opts.save!==false)save();
 return cnt;
}
function bulkArchiveRecords(ids,archived){
 const list=Array.isArray(ids)?ids:[];
 if(!list.length)return 0;
 C.snap((archived?'Массовый архив':'Разархивирование')+' ('+list.length+' зап.)');
 let cnt=0;
 list.forEach(id=>{
  const r=C.DB.rec[id];if(!r||r.b<=0)return;
  if(archived){r.v._archived=Date.now();}else{delete r.v._archived;}
  r.e=Date.now();C.DB.dirty[id]=1;if(C.touchRev)C.touchRev(id);cnt++;
 });
 C.inval();save();return cnt;
}

function matchFilter(r,f,customFilter,customMode){
 let ok=true;
 if(f){
  const g=n=>C.get(r,n),s=g('Статус'),d=g('Дата');
  switch(f){
   case'mit':ok=g('Приоритет / Фокус')=='🔥 Главный фокус дня (MIT)'&&!['Завершено','Отменено'].includes(s);break;
   case'today_open':ok=sameDay(d,todayD())&&!['Завершено','Отменено'].includes(s);break;
   case'today_or_overdue':ok=d&&diffDays(d)<=0&&!['Завершено','Отменено'].includes(s);break;
   case'overdue_tasks':ok=d&&diffDays(d)<0&&g('Тип')=='Задача'&&!['Завершено','Отменено','На паузе','Ожидание'].includes(s);break;
   case'waiting_tasks':ok=s=='Ожидание';break;
   case'done_today':ok=sameDay(g('Завершено'),todayD());break;
   case'done_week':{const z=g('Завершено');ok=z&&diffDays(z)>=-7&&diffDays(z)<=0;break}
   case'week_open':ok=!['Завершено','Отменено'].includes(s)&&['Просрочено','Сегодня','Завтра','Эта неделя'].includes(g('Горизонт'));break;
   case'open':ok=!['Завершено','Отменено','Достигнуто','Оплачен','Отменён','Готово'].includes(s);break;
   case'not_cancelled':ok=!['Отменено','Отменён'].includes(s);break;
   case'no_date_open':ok=!d&&!['Завершено','Отменено'].includes(s);break;
   case'in_progress':ok=s=='В работе';break;
   case'done':ok=s=='Завершено';break;
   case'routine_today':ok=g('Актуально сегодня?')===true;break;
   case'active_cb':ok=g('Активно')===true;break;
   case'inactive_cb':ok=!g('Активно');break;
   case'inbox_open':ok=s!='Разобрано';break;
   case'inbox_done':ok=s=='Разобрано';break;
   case'bday_30':{const x=g('Дней до ДР');ok=x!=null&&x!==''&&x<=30;break}
   case'bday_14':{const x=g('Дней до ДР');ok=x!=null&&x!==''&&x<=14;break}
   case'bday_60':{const x=g('Дней до ДР');ok=x!=null&&x!==''&&x<=60;break}
   case'evening_log':ok=g('Тип')=='Вечерний итог';break;
   case'decisions':ok=['Решение','Встреча / Протокол'].includes(g('Тип'));break;
   case'core_spheres':ok=g('Тип сферы')=='Core (Колесо баланса)';break;
   case'ideas_active':ok=['Мысль','Зреет'].includes(s);break;
   case'ideas_done':ok=s=='Внедрено';break;
   case'unpaid':ok=(g('Остаток к оплате')||0)>0&&s!='Отменено';break;
   case'work_tasks':ok=(g('Заявка')||[]).length>0&&!['Завершено','Отменено'].includes(s);break;
   case'work_calls':ok=g('Тип')=='Событие'&&(g('Заявка')||[]).length>0&&s!='Завершено';break;
   case'work_people':ok=g('Круг общения')=='Коллеги и партнёры';break;
   case'work_docs':ok=g('Категория')=='Работа и шаблоны'||(g('Заявка')||[]).length>0;break;
   case'radar_docs':{const e=g('Срок действия до');ok=e&&diffDays(e)<=30;break}
   case'radar_warranty':ok=String(g('Статус гарантии')||'').includes('🟠');break;
   case'radar_car':ok=!String(g('Контроль ТО')||'').includes('🟢');break;
   case'radar_subs':{const e=g('Следующее списание');ok=s=='Активна'&&e&&diffDays(e)<=7;break}
   case'radar_courses':ok=s=='Идёт'&&!String(g('Контроль')||'').includes('🟢');break;
   case'active_acc':ok=g('Активен')===true;break;
   case'budget_cur':ok=g('Статус месяца')=='Идёт';break;
   case'subs_active':ok=s=='Активна';break;
   case'ops_month':{const n=new Date();ok=s=='Проведено'&&d&&d.getMonth()==n.getMonth()&&d.getFullYear()==n.getFullYear();break}
   case'ops_plan':ok=s=='Запланировано';break;
   case'ops_err':ok=g('Контроль операции')!='✔ Ок'&&s!='Отменено';break;
   case'debts_active':ok=s=='Активен';break;
   case'kitchen_low':ok=['Заканчивается','Нет — купить'].includes(s);break;
   case'freezer':ok=g('Зона хранения')=='Морозилка';break;
   case'fav_recipe':ok=g('Любимое блюдо')===true;break;
   case'fast_recipe':ok=g('Время готовки (мин)')>0&&g('Время готовки (мин)')<=20;break;
   case'freeze_recipe':ok=g('Заготовка в морозилку')===true;break;
   case'care_morning':ok=(g('Этап рутины')||[]).some(x=>x.includes('Утро'));break;
   case'care_evening':ok=(g('Этап рутины')||[]).some(x=>x.includes('Вечер'));break;
   case'wardrobe':ok=String(g('Категория')||'').includes('Гардероб');break;
   case'not_wardrobe':ok=!String(g('Категория')||'').includes('Гардероб');break;
   case'outfits':ok=g('Тип')=='Образ';break;
   case'moodboard':ok=g('Тип')!='Образ';break;
   case'buy_wardrobe':ok=g('Категория')=='Гардероб'&&s!='Куплено';break;
   case'prog_active':ok=g('Статус цикла')=='Активна';break;
   case'courses_active':ok=['Идёт','Запланирован'].includes(s);break;
   case'health_open':ok=s!='Решено / Архив';break;
   case'bio_out':ok=/[▼▲]/.test(String(g('Оценка')||''));break;
   case'med_docs':ok=g('Категория')=='Медицина и анализы';break;
   case'doctors':ok=g('Круг общения')=='Врачи и специалисты';break;
   case'car_docs':ok=g('Категория')=='Автомобиль';break;
   case'car_buy':ok=g('Категория')=='Автозапчасти';break;
   case'cat_buy':ok=g('Категория')=='Кошка'&&s!='Куплено';break;
   case'cat_tasks':ok=String(g('Отображаемая сфера')||'').includes('Кошка')&&!['Завершено','Отменено'].includes(s);break;
   case'cat_docs':ok=String(g('Категория')||'').includes('Кошка');break;
   case'gift_ideas':ok=(g('Подарок для')||[]).length>0&&s!='Переведено в покупки';break;
   case'gift_buy':ok=(g('Для кого')||[]).length>0&&s!='Куплено';break;
   case'trips':ok=g('Тип проекта')=='Поездка'&&s!='Отменено';break;
   case'buy_open':ok=s!='Куплено';break;
   case'buy_done':ok=s=='Куплено';break;
   case'buy_pvz':ok=!!LF.fmt(g('Статус ПВЗ / Возврата'))||s=='Заказано / В пути';break;
   case'wish_open':ok=s=='Хочу';break;
   case'has_exp':ok=!!g('Срок действия до');break;
   case'root_topics':ok=!(g('Родительская тема')||[]).length;break;
   case'learning_active':ok=s=='В процессе';break;
   case'books':ok=['Книга','Аудиокнига'].includes(g('Тип контента'));break;
   case'movies':ok=['Фильм','Сериал','Документальный'].includes(g('Тип контента'));break;
   case'lessons_open':ok=['Не начато','В процессе'].includes(s);break;
   case'fav_note':ok=g('Избранное')===true;break;
   case'psy_open':ok=s!='Проработано / Инсайт';break;
   case'six_m':ok=g('6 Months Challenge')===true&&s!='Отменено';break;
   case'rev_6m':ok=g('Тип обзора')=='6 Months';break;
   case'rev_week':ok=g('Тип обзора')=='Неделя';break;
   case'sura_active':ok=['Читаю / Изучаю тафсир','Заучиваю'].includes(g('Статус изучения'));break;
   case'dua_fav':ok=g('Избранное')===true;break;
   case'amal_open':ok=(g('Сура Корана')||[]).length>0&&s!='Завершено';break;
   case'tafsir':ok=g('Категория')=='Тафсир / Тадаббур';break;
   case'val_active':ok=g('Активна')===true;break;
   case'vis_active':ok=s=='Актуально';break;
   default:ok=true;
  }
 }
 if(!ok)return false;
 if(customFilter&&typeof customFilter=='object'&&!Array.isArray(customFilter)&&Array.isArray(customFilter.rules)&&customFilter.rules.length){
  return evalNestedFilter(r,customFilter);
 }
 if(Array.isArray(customFilter)&&customFilter.length){
  return customMode=='any'?customFilter.some(ru=>evalRule(r,ru)):customFilter.every(ru=>evalRule(r,ru));
 }
 return true;
}

function calcFooter(P,R,extraCol=false){
 if(!R.length)return'';let any=false;
 const hasOpType=P.some(x=>x&&x.name=='Тип операции');
 const cells=P.map((p,i)=>{
  if(i==0)return`<td>Всего: ${R.length}</td>`;
  if(hasOpType&&p.name=='Сумма')return`<td></td>`;
  if(p.type=='checkbox'){any=true;const cnt=R.filter(r=>C.get(r,p.name)===true).length;return`<td>${Math.round(cnt/R.length*100)}%</td>`}
  if(isSumProp(p)||p.type=='number'){const mode=(st.ftMode&&st.ftMode[p.name])||'sum';const txt=window.LIFEOS_EXT_DBP?LIFEOS_EXT_DBP.calcFooterCell(R,p,mode,C):'';if(txt){any=true;return`<td data-ft-cyc="${esc(p.name)}" style="cursor:pointer" title="Клик: сменить расчёт (14 режимов)">${esc(txt)}</td>`}}
  return`<td></td>`;
 });
 return any?`<tfoot><tr>${extraCol?'<td></td>':''}${cells.join('')}</tr></tfoot>`:'';
}

function sortByCol(R,col,dir){
 return [...R].sort((a,b)=>{
  let va=C.get(a,col),vb=C.get(b,col);
  if(va instanceof Date)va=+va;if(vb instanceof Date)vb=+vb;
  if(va&&va.__styled)va=va.text;if(vb&&vb.__styled)vb=vb.text;
  if(Array.isArray(va))va=LF.fmt(va);if(Array.isArray(vb))vb=LF.fmt(vb);
  if(va==null||va==='')return 1;if(vb==null||vb==='')return -1;
  if(typeof va=='number'&&typeof vb=='number')return (va-vb)*dir;
  return String(va).localeCompare(String(vb),'ru')*dir;
 });
}
function sortRecords(R,sortKey){const s=st.sort[sortKey];return s?sortByCol(R,s.col,s.dir):R}
function _manualOrderVal(r){
 const o=r&&r.v&&r.v._order;
 return (typeof o=='number'&&!isNaN(o))?o:null;
}
function _sortByManualOrder(rows){
 const hasAny=rows.some(r=>_manualOrderVal(r)!=null);
 if(!hasAny)return rows;
 return [...rows].sort((a,b)=>{
  const oa=_manualOrderVal(a),ob=_manualOrderVal(b);
  if(oa!=null&&ob!=null)return oa-ob;
  if(oa!=null)return -1;
  if(ob!=null)return 1;
  return (b.c||0)-(a.c||0);
 });
}
function _applyManualOrderAfterDrop(dragId,targetId,after,scopeKey,visibleIds){
 const rDrag=C.DB.rec[dragId];if(!rDrag)return;
 const baseNum=rDrag.b;
 const allInBase=C.list(baseNum);
 const ordered=(visibleIds&&visibleIds.length?visibleIds.map(id=>C.DB.rec[id]).filter(Boolean):_sortByManualOrder(allInBase)).filter(r=>r.b==baseNum);
 allInBase.forEach(r=>{if(!ordered.some(x=>x.id===r.id))ordered.push(r);});
 const fromIdx=ordered.findIndex(r=>r.id===dragId);
 if(fromIdx>=0)ordered.splice(fromIdx,1);
 let toIdx=ordered.length;
 if(targetId&&targetId!==dragId){
  const ti=ordered.findIndex(r=>r.id===targetId);
  if(ti>=0)toIdx=after?ti+1:ti;
 }
 ordered.splice(toIdx,0,rDrag);
 const nowTs=Date.now();
 ordered.forEach((r,idx)=>{
  if(C.touchTx)C.touchTx(r.id);
  r.v._order=idx;
  r.e=nowTs;
  C.DB.dirty[r.id]=1;
  if(C.touchRev)C.touchRev(r.id);
 });
 if(scopeKey)delete st.sort[scopeKey];
 C.inval(baseNum);
}

const HELPER={C,LF,esc,dstr,st,title,toast,getAutoRules:()=>AUTO_RULES,resolveVal:(r,tok,d)=>resolveVal(r,tok,d)};

function isInlineEditable(p){return p&&['title','text','number','select','status','date'].includes(p.type)}

function renderView(v,key){
 const n=v.b;if(!C.base(n))return`<div class="empty-box">База №${n} не найдена</div>`;
 if(APP_CFG.pinHash&&(APP_CFG.lockedBases||[]).includes(n)&&!st.pinUnlocked['b_'+n]){
  return`<div class="empty-box">🔐 База №${n} (${esc(C.base(n).name)}) защищена ПИН-кодом · <button class="sm sec" data-b="${n}">Ввести ПИН</button></div>`;
 }
 const P=(v.cols||[]).map(nm=>C.pdef(n,nm)).filter(Boolean);
 const useP=P.length?P:C.props(n).filter(p=>p.type=='title'||(['Pinned','Show','Sidebar'].includes(p.vis)&&p.type!='button')).slice(0,6);
 let R=C.list(n).filter(r=>matchFilter(r,v.filter,v.customFilter,v.customFilterMode));

 // A9: Global Dashboard Filter
 const gf=st.view=='page'?(st.gflt[st.page]||null):null;
 if(gf){
  if(gf.q){const gq=gf.q.toLowerCase();R=R.filter(r=>title(r).toLowerCase().includes(gq)||looksFor(r,gq));}
  if(gf.ym){const dp=C.props(n).find(p=>p.type=='date');if(dp)R=R.filter(r=>{const d=C.get(r,dp.name);return d instanceof Date&&(d.getFullYear()+'-'+pad(d.getMonth()+1))==gf.ym;});}
  if(gf.proj){const prp=C.props(n).find(p=>p.type=='relation'&&p.target==7);if(prp)R=R.filter(r=>(r.v[prp.name]||[]).includes(gf.proj));}
 }
 const vq=(st.vSearch[key]||'').trim().toLowerCase();
 const vf=st.vFilter[key]||{};
 if(vq)R=R.filter(r=>title(r).toLowerCase().includes(vq)||looksFor(r,vq));
 if(vf.prop&&vf.val)R=R.filter(r=>LF.fmt(C.get(r,vf.prop))==vf.val);
 if(Array.isArray(st.sort[key]))R=V6.multiSort(R,st.sort[key],C,LF);
 else if(st.sort[key])R=sortRecords(R,key);
 else if(Array.isArray(v.sorts)&&v.sorts.length)R=V6.multiSort(R,v.sorts,C,LF);
 else if(v.sort=='date_desc')R.sort((a,b)=>(+C.get(b,'Дата')||b.c)-(+C.get(a,'Дата')||a.c));
 else if(typeof v.sort=='string'&&v.sort.startsWith('prop:')){const[,col,dr]=v.sort.split(':');R=sortByCol(R,col,dr=='desc'?-1:1)}
 else R=_sortByManualOrder(R);
 const _fullR=R;
 let _viewMoreHtml='';
 if(v.limit&&v.mode!='chart'&&v.mode!='timeline'&&v.mode!='map'){
  R=R.slice(0,v.limit);
 }else if(['table','list','gallery','masonry','feed'].includes(v.mode||'table')&&R.length>60){
  const _vl=st.vLimit[key]||60;
  if(R.length>_vl){
   const _tot=R.length;
   R=R.slice(0,_vl);
   _viewMoreHtml=`<div class="more-row"><span>Показано ${R.length} из ${_tot}</span><button type="button" class="sm sec" data-vmore="${esc(key)}">Показать ещё (+60)</button><button type="button" class="sm sec" data-vall="${esc(key)}">Все (${_tot})</button></div>`;
  }
 }
 const condCls=r=>V6.evalCondColor(r,v,C,LF);

 let out='';
 if(st.vbarOpen[key]){
  const fProp=C.props(n).find(p=>p.type=='status'||p.type=='select');
  const fOpts=fProp?(fProp.type=='status'?Object.values((fProp.opts&&fProp.opts.status)||{}).flat().map(x=>x[0]):(fProp.opts||[]).map(x=>x.name)):[];
  out+=`<div class="vbar"><input data-vq="${esc(key)}" placeholder="🔍 Поиск в виде…" value="${esc(st.vSearch[key]||'')}">`
   +(fProp?`<select data-vf="${esc(key)}|${esc(fProp.name)}"><option value="">Все (${esc(fProp.name)})</option>${fOpts.map(o=>`<option ${vf.val==o?'selected':''}>${esc(o)}</option>`).join('')}</select>`:'')
   +((vq||vf.val)?`<button class="sm sec" data-vclr="${esc(key)}">Сброс</button>`:'')+`</div>`;
 }
 if(v.hint)out+=`<div class="hint-line">${esc(v.hint)}</div>`;
 if(v.extraBtn)out+=`<div style="margin-bottom:7px"><button class="sm" data-pbtn='${esc(JSON.stringify(v.extraBtn))}'>${esc(v.extraBtn.label)}</button></div>`;
 if(v.mode=='dashboard'&&window.LIFEOS_EXT_DB)return out+LIFEOS_EXT_DB.renderBaseDashboard(v,R,key,{C,M,HELPER,esc,title});
 if(v.mode=='chart')return out+M.renderChart(v,R,HELPER);
 if(v.mode=='timeline')return out+M.renderTimeline(v,R,HELPER);
 if(v.mode=='feed')return out+V6.renderFeedView(v,R,{...HELPER,show,getCardImg,useP,condCls})+_viewMoreHtml;
 if(v.mode=='map')return out+V6.renderMapView(v,R,key,HELPER);
 if(v.mode=='masonry')return out+V6.renderMasonryView(v,R,{...HELPER,show,getCardImg,useP,condCls})+_viewMoreHtml;

 if(v.mode=='calendar'){
  const dp=v.dateProp||'Дата',cm=st.calMode||'month';
  const tn=new Date(),tnISO=todayISO();
  const mn=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const wdNames=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const recOnDay=(dayStart)=>R.filter(r=>{
   const dt=C.get(r,dp);if(!dt)return false;
   const s0=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()).getTime();
   const e0=dt.end?new Date(dt.end.getFullYear(),dt.end.getMonth(),dt.end.getDate()).getTime():s0;
   return dayStart>=s0&&dayStart<=e0;
  });
  const modeBtns=`<span style="margin-left:auto;display:flex;gap:3px">${[['month','Месяц'],['week','Неделя'],['day','День (блоки)']].map(([mk,ml])=>`<button class="sm ${cm==mk?'':'sec'}" data-cmode="${mk}">${ml}</button>`).join('')}</span>`;
  const recTimeStr=(r)=>{
   const bt=C.pdef(n,'Блок (время)')?C.get(r,'Блок (время)'):null;
   const dt=(bt instanceof Date)?bt:C.get(r,dp);
   if(dt instanceof Date&&(dt.getHours()||dt.getMinutes()))return pad(dt.getHours())+':'+pad(dt.getMinutes());
   return'';
  };

  if(cm=='week'){
   const ref=new Date(tn.getFullYear(),tn.getMonth(),tn.getDate()+(st.calOff*7));
   const dow=(ref.getDay()||7)-1,mon=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate()-dow);
   const sun=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6);
   let colsHtml='';
   for(let i=0;i<7;i++){
    const dd=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i);
    const dayISO=dd.getFullYear()+'-'+pad(dd.getMonth()+1)+'-'+pad(dd.getDate());
    const dayR=recOnDay(dd.getTime()).sort((a,b)=>(recTimeStr(a)||'99:99').localeCompare(recTimeStr(b)||'99:99'));
    colsHtml+=`<div class="cw-col ${dayISO==tnISO?'today':''}" data-cday="${dayISO}" data-cdp="${esc(dp)}">
     <div class="cw-hdr"><span>${wdNames[i]} · ${dd.getDate()}.${pad(dd.getMonth()+1)}</span><button type="button" class="cday-add" data-cday-add="${n}|${dayISO}|${esc(dp)}" title="Добавить запись на ${dayISO}">+</button></div>
     ${dayR.map(r=>{const tm=recTimeStr(r);return`<div class="cev${condCls(r)}" draggable="true" data-r="${r.id}" data-drag-cal="${r.id}|${esc(dp)}" style="white-space:normal">${tm?`<b>${tm}</b> `:''}${esc(title(r))}</div>`}).join('')||'<div class="cnt" style="padding:6px 2px">—</div>'}
    </div>`;
   }
   const lbl=`${pad(mon.getDate())}.${pad(mon.getMonth()+1)} — ${pad(sun.getDate())}.${pad(sun.getMonth()+1)}.${sun.getFullYear()}`;
   return out+`<div class="cal-h"><button class="sm sec" id="cprev">←</button><b>Неделя · ${lbl}</b><button class="sm sec" id="cnext">→</button><button class="sm sec" id="ctoday">Сегодня</button>${modeBtns}</div><div class="cw-grid">${colsHtml}</div>`;
  }

  if(cm=='day'){
   const dd=new Date(tn.getFullYear(),tn.getMonth(),tn.getDate()+st.calOff);
   const dayISO=dd.getFullYear()+'-'+pad(dd.getMonth()+1)+'-'+pad(dd.getDate());
   const dayR=recOnDay(dd.getTime());
   const byHour={},allDay=[];
   dayR.forEach(r=>{
    const bt=C.pdef(n,'Блок (время)')?C.get(r,'Блок (время)'):null;
    const dt=(bt instanceof Date)?bt:C.get(r,dp);
    const hr=(dt instanceof Date&&(dt.getHours()||dt.getMinutes()))?dt.getHours():-1;
    if(hr>=6&&hr<=23)(byHour[hr]=byHour[hr]||[]).push(r);
    else allDay.push(r);
   });
   const adHtml=`<div class="cd-allday"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px"><b style="font-size:12px;color:var(--brown-d)">📌 Весь день / без времени (${allDay.length})</b><button type="button" class="sm sec" data-cday-add="${n}|${dayISO}|${esc(dp)}">+ Добавить на день</button></div><div style="display:flex;flex-wrap:wrap;gap:5px">${allDay.map(r=>`<div class="cev${condCls(r)}" draggable="true" data-r="${r.id}" data-drag-cal="${r.id}|${esc(dp)}">${esc(title(r))}</div>`).join('')||'<span class="cnt">Нет задач без времени — кликни на любой час ниже, чтобы поставить тайм-блок</span>'}</div></div>`;
   let hrsHtml='';
   for(let h=6;h<=23;h++){
    const hh=pad(h)+':00',hISO=dayISO+'T'+hh,items=byHour[h]||[];
    hrsHtml+=`<div class="cd-row" data-chour="${hISO}" data-cdp="${esc(dp)}"><div class="cd-hr">${hh}</div><div class="cd-slot" data-cday-add="${n}|${hISO}|${esc(dp)}" title="Кликни, чтобы добавить тайм-блок на ${hh}">${items.map(r=>{const done=/Завершено|Готово/.test(r.v['Статус']||'');const tm=recTimeStr(r);return`<div class="cd-blk ${done?'done':''}" draggable="true" data-r="${r.id}" data-drag-cal="${r.id}|${esc(dp)}">${tm?`<span>${tm}</span>`:''}<span>${esc(title(r))}</span></div>`}).join('')}</div></div>`;
   }
   const dLbl=`${wdNames[(dd.getDay()||7)-1]}, ${dd.getDate()} ${mn[dd.getMonth()].toLowerCase()} ${dd.getFullYear()}`;
   return out+`<div class="cal-h"><button class="sm sec" id="cprev">←</button><b>${dLbl}</b><button class="sm sec" id="cnext">→</button><button class="sm sec" id="ctoday">Сегодня</button>${modeBtns}</div>${adHtml}<div class="cd-hours">${hrsHtml}</div>`;
  }

  // Month View (default) + click '+' on any day to add
  const base=new Date();base.setDate(1);base.setMonth(base.getMonth()+st.calOff);
  const y=base.getFullYear(),m=base.getMonth(),first=(new Date(y,m,1).getDay()||7)-1,days=new Date(y,m+1,0).getDate();
  const isCurM=tn.getFullYear()==y&&tn.getMonth()==m;
  let cells='';for(let i=0;i<first;i++)cells+='<div class="cdim"></div>';
  for(let d=1;d<=days;d++){
   const dayISO=y+'-'+pad(m+1)+'-'+pad(d),dayStart=new Date(y,m,d).getTime();
   const dayR=recOnDay(dayStart);
   cells+=`<div class="cday ${isCurM&&d==tn.getDate()?'today':''}" data-cday="${dayISO}" data-cdp="${esc(dp)}"><div class="cday-hdr"><b>${d}</b><button type="button" class="cday-add" data-cday-add="${n}|${dayISO}|${esc(dp)}" title="Добавить запись на ${dayISO}">+</button></div>${dayR.map(r=>{const dt=C.get(r,dp);const isSpan=dt&&dt.end&&!sameDay(dt,dt.end);return`<div class="cev ${isSpan?'span':''}" draggable="true" data-r="${r.id}" data-drag-cal="${r.id}|${esc(dp)}" title="Перетащи на другой день для переноса">${esc(title(r))}</div>`}).join('')}</div>`;
  }
  return out+`<div class="cal-h"><button class="sm sec" id="cprev">←</button><b>${mn[m]} ${y}</b><button class="sm sec" id="cnext">→</button><button class="sm sec" id="ctoday">Сегодня</button>${modeBtns}</div><div class="cal-g"><div class="ch">Пн</div><div class="ch">Вт</div><div class="ch">Ср</div><div class="ch">Чт</div><div class="ch">Пт</div><div class="ch">Сб</div><div class="ch">Вс</div>${cells}</div>`;
 }

 const qaVals=v.addVals||(v.filter?FILTER_DEFAULTS[v.filter]||{}:{});
 const qaHtml=v.quickAdd?`<form class="qadd" data-qa="${n}" data-qav='${esc(JSON.stringify(qaVals))}'><input placeholder="+ Быстро добавить в «${esc(C.base(n).name)}» и Enter…"></form>`:'';
 if(!R.length&&v.mode!='board'){
  const canAdd=!(C.base(n)&&C.base(n).locked);
  const addAttr=canAdd?` data-vadd="${n}" data-vvals='${esc(JSON.stringify(v.addVals||{}))}' style="cursor:pointer" title="Нажми, чтобы создать новую запись"`:'';
  return out+`<div class="empty-box"${addAttr}>${esc(v.empty||'Пока пусто')}${canAdd?'<div style="margin-top:5px;color:var(--brown);font-size:12px">＋ Нажми сюда, чтобы добавить запись</div>':''}</div>`+qaHtml;
 }

 // BOARD (Kanban with Drag & Drop + A1 CondColor + A5 Swimlanes)
 if(v.mode=='board'&&v.group){
  const gp=C.pdef(n,v.group);
  const canDrop=gp&&(gp.type=='status'||gp.type=='select');
  const renderBoardSlice=(items)=>{
   const grp={};
   if(gp&&gp.type=='status'){Object.values((gp.opts&&gp.opts.status)||{}).flat().forEach(o=>{grp[o[0]]=[]})}
   else if(gp&&gp.type=='select'){(gp.opts||[]).forEach(o=>{grp[o.name]=[]})}
   items.forEach(r=>{
    const raw=C.get(r,v.group);
    if(Array.isArray(raw)&&raw.length&&!(raw[0]&&raw[0].id))raw.forEach(k=>{(grp[k]=grp[k]||[]).push(r)});
    else{const k=LF.fmt(raw)||'Без группы';(grp[k]=grp[k]||[]).push(r)}
   });
   const bEnts=(window.LIFEOS_EXT_DB&&LIFEOS_EXT_DB.orderAndFilterGroups)?LIFEOS_EXT_DB.orderAndFilterGroups(Object.entries(grp),v.groupOrder,v.hideEmptyGroups):Object.entries(grp);
   return`<div class="board">${bEnts.map(([k,list])=>`<div class="bcol" ${canDrop?`data-bcol="${esc(v.group)}|${esc(k)}"`:''}><div class="bh"><span>${esc(k)}</span><i>${list.length}</i></div>${list.map(r=>`<div class="card${condCls(r)}" ${canDrop?`draggable="true" data-drag-card="${r.id}|${esc(v.group)}"`:''} data-r="${r.id}"><div class="ct" style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px"><span>${esc(title(r))}</span><button type="button" class="qa-dot" data-qsheet="${r.id}" title="Быстрые действия">⚡</button></div><div class="cm">${useP.slice(1).map(p=>show(r,p,true)).filter(Boolean).join(' ')}</div></div>`).join('')||'<div class="hint" style="text-align:center;padding:6px 0">Пусто</div>'}</div>`).join('')}</div>`;
  };
  if(v.subGroup){
   const lanes={};R.forEach(r=>{const lk=LF.fmt(C.get(r,v.subGroup))||'Без дорожки';(lanes[lk]=lanes[lk]||[]).push(r);});
   return out+Object.entries(lanes).map(([lk,litems])=>`<div class="swimlane"><div class="swim-hdr">📂 ${esc(lk)} · ${litems.length}</div>${renderBoardSlice(litems)}</div>`).join('')+qaHtml;
  }
  return out+renderBoardSlice(R)+qaHtml;
 }

 // GALLERY (with real image cover previews + size & fit + A1 CondColor)
 if(v.mode=='gallery'){
  const szCls=v.cardSize=='sm'?' sz-sm':v.cardSize=='lg'?' sz-lg':'';
  const fitCls=v.cardFit=='contain'?' fit-contain':'';
  return out+`<div class="gal${szCls}">${R.map(r=>{
   const img=v.showCover===false?'':getCardImg(r);
   return`<div class="card${condCls(r)}" ${!(C.base(n)&&C.base(n).locked)?`draggable="true" data-drag-rec="${r.id}|${esc(key)}"`:''} data-r="${r.id}">${img?`<img class="card-img${fitCls}" src="${esc(img)}" alt="">`:''}<div class="ct">${esc(title(r))}</div><div class="cm">${useP.map(p=>`<div class="gr"><span class="gk">${esc(p.name)}:</span><span>${show(r,p,true)||'—'}</span></div>`).join('')}</div></div>`;
  }).join('')}</div>`+_viewMoreHtml+qaHtml;
 }

 const kidsByPar={},inSet=new Set(R.map(r=>r.id));
 C.list(n).forEach(r=>{const pid=r.v&&r.v._parent;if(pid){(kidsByPar[pid]=kidsByPar[pid]||[]).push(r);}});
 const topR=R.filter(r=>!(r.v&&r.v._parent&&inSet.has(r.v._parent)));

 if(v.mode=='list'){
  const lRow=(r,isSub)=>{
   const kids=kidsByPar[r.id]||[],exp=!!st.subExp[r.id];
   const expBtn=kids.length?`<span class="sub-exp" data-subexp="${r.id}" title="Подзадачи (${kids.length})">${exp?'▾':'▸'}</span>`:'';
   return`<div class="lrow${isSub?' sub-row':''}${condCls(r)}" ${!(C.base(n)&&C.base(n).locked)?`draggable="true" data-drag-rec="${r.id}|${esc(key)}"`:''} data-r="${r.id}"><span class="lt">${expBtn}${esc(title(r))}${kids.length?`<span class="sub-cnt">${kids.length}</span>`:''}</span><span class="lm">${useP.slice(1).map(p=>show(r,p,true)).filter(Boolean).join(' ')}<button type="button" class="qa-dot" data-qsheet="${r.id}" title="Быстрые действия (статус / дата)">⚡</button></span></div>`
    +(exp?kids.map(k=>lRow(k,true)).join(''):'');
  };
  return out+`<div class="lst">${topR.map(r=>lRow(r,false)).join('')}</div>`+_viewMoreHtml+qaHtml;
 }

 const sr=st.sort[key],srArr=Array.isArray(sr)?sr:(sr?[sr]:[]);
 const wrapOn=(key in st.tblWrap)?st.tblWrap[key]:!!v.tblWrap;
 const frzOn=(key in st.tblFreeze)?st.tblFreeze[key]:!!v.tblFreeze;
 const th=useP.map(p=>{
  const si=srArr.findIndex(x=>x.col==p.name);
  const ind=si>=0?((srArr[si].dir=='desc'||srArr[si].dir<0)?' ↓':' ↑')+(srArr.length>1?(si+1):''):'';
  const cw=st.colW[key+'|'+p.name];
  return`<th class="sortable" data-sort="${esc(key)}|${esc(p.name)}" style="${cw?`width:${cw}px;min-width:${cw}px;max-width:${cw}px`:''}" title="Клик — сортировка · Shift+клик — мульти-сортировка">${esc(p.name)}${ind}<span class="col-resizer" data-col-rsz="${esc(key)}|${esc(p.name)}"></span></th>`;
 }).join('');
 const rowHtml=(r,isSub)=>{
  const kids=kidsByPar[r.id]||[],exp=!!st.subExp[r.id];
  return`<tr class="${isSub?'sub-row':''}${condCls(r)}" ${!(C.base(n)&&C.base(n).locked)?`draggable="true" data-drag-rec="${r.id}|${esc(key)}"`:''} data-r="${r.id}">${useP.map((p,ci)=>{
   const pref=(ci===0&&!isSub)?(kids.length?`<span class="sub-exp" data-subexp="${r.id}">${exp?'▾':'▸'}</span>`:''):'';
   const suff=(ci===0&&!isSub)?(kids.length?`<span class="sub-cnt">${kids.length}</span>`:'')+`<button type="button" class="mini-btn sub-add" data-subadd="${r.id}" title="Добавить подзадачу">+</button>`:'';
   const cw=st.colW[key+'|'+p.name];
   return`<td style="${cw?`width:${cw}px;max-width:${cw}px`:''}" ${isInlineEditable(p)?`data-cell="${r.id}|${esc(p.name)}" title="Двойной клик для быстрого редактирования"`:''}>${pref}${show(r,p,true)}${suff}</td>`;
  }).join('')}</tr>`+(exp?kids.map(k=>rowHtml(k,true)).join(''):'');
 };
 let bodyRows='';
 if(v.group){
  const grp={};topR.forEach(r=>{const k=LF.fmt(C.get(r,v.group))||'Без группы';(grp[k]=grp[k]||[]).push(r)});
  const tEnts=(window.LIFEOS_EXT_DB&&LIFEOS_EXT_DB.orderAndFilterGroups)?LIFEOS_EXT_DB.orderAndFilterGroups(Object.entries(grp),v.groupOrder,v.hideEmptyGroups):Object.entries(grp);
  bodyRows=tEnts.map(([k,list])=>{
   if(v.subGroup){
    const sgrp={};list.forEach(r=>{const sk2=LF.fmt(C.get(r,v.subGroup))||'—';(sgrp[sk2]=sgrp[sk2]||[]).push(r);});
    return`<tr class="grp-row"><td colspan="${useP.length}">${esc(k)} · ${list.length}</td></tr>`
     +Object.entries(sgrp).map(([sk2,sl])=>`<tr class="subgrp-row"><td colspan="${useP.length}">↳ ${esc(sk2)} · ${sl.length}</td></tr>`+sl.map(r=>rowHtml(r,false)).join('')).join('');
   }
   return`<tr class="grp-row"><td colspan="${useP.length}">${esc(k)} · ${list.length}</td></tr>`+list.map(r=>rowHtml(r,false)).join('');
  }).join('');
 }else bodyRows=topR.map(r=>rowHtml(r,false)).join('');
 const tTools=`<div style="display:flex;justify-content:flex-end;gap:5px;margin-bottom:4px">
  <button type="button" class="mini-btn ${wrapOn?'pri':''}" data-twrap="${esc(key)}" title="Перенос текста в ячейках">↩ Перенос</button>
  <button type="button" class="mini-btn ${frzOn?'pri':''}" data-tfrz="${esc(key)}" title="Закрепить 1-ю колонку">📌 Закрепить</button>
 </div>`;
 return out+tTools+`<div class="tw${wrapOn?' tbl-wrap':''}${frzOn?' tbl-freeze':''}"><table><thead><tr>${th}</tr></thead><tbody>${bodyRows}</tbody>${calcFooter(useP,_fullR)}</table></div>`+_viewMoreHtml+qaHtml;
}

function renderBlock(blk,key){
 if(!blk||blk.hidden)return'';

 if(blk.type=='photo_strip'){
  const imgs=blk.images&&blk.images.length?blk.images:['','','',''];
  return`<div class="ed-strip">${imgs.map((u,idx)=>{
   const src=u&&(u.startsWith('media://')?`data-media-id="${esc(u.slice(8))}" data-media-var="full" src=""`:`src="${esc(M.imgUrl(u)||u)}"`);
   return`<div class="ed-strip-cell" data-strip-pick="${esc(key)}|${idx}" title="Нажми, чтобы выбрать фото из Медиатеки">${u?`<img ${src} loading="lazy">`:'<span>＋ Фото</span>'}</div>`;
  }).join('')}</div>`;
 }
 if(blk.type=='photo_cards'){
  const items=(blk.items&&blk.items.length)?blk.items:(P_MAP[st.page]&&P_MAP[st.page].links||['P1','P2','P3','P4','P5','P7']).slice(0,6).map(pid=>({page:pid,img:''}));
  return`<div class="ed-cards">${items.map((it,idx)=>{
   const tp=P_MAP[it.page];const lbl=it.label||(tp?tp.title:it.page);const ico=tp?tp.icon:'📄';
   const u=it.img||'';
   const imgHtml=u?(u.startsWith('media://')?`<img data-media-id="${esc(u.slice(8))}" data-media-var="thumb" src="" loading="lazy">`:`<img src="${esc(M.imgUrl(u)||u)}" loading="lazy">`):`<span>${esc(ico)}</span>`;
   return`<div class="ed-card" ${st.layoutMode?`data-pcard-pick="${esc(key)}|${idx}" title="Выбрать фото карточки"`:`data-page="${esc(it.page)}"`}><div class="ed-card-img">${imgHtml}</div><div class="ed-card-cap">${esc(lbl)}</div></div>`;
  }).join('')}</div>`;
 }
 if(blk.type=='flip_clock'){
  const now=new Date(),hh=pad(now.getHours()),mm=pad(now.getMinutes());
  const dStr=now.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'short'});
  return`<div class="ed-flip"><div class="ed-flip-box"><div class="ed-flip-num">${hh}</div><div class="ed-flip-sub">${esc(dStr.split(',')[0]||'')}</div></div><div class="ed-flip-box"><div class="ed-flip-num">${mm}</div><div class="ed-flip-sub">${esc(dStr.split(',')[1]||dStr)}</div></div></div>`;
 }
 if(blk.type=='quote_card'){
  return`<div class="ed-quote"><blockquote>${esc(blk.text||'Тихая дисциплина и бережный ритм каждого дня.')}</blockquote>${blk.author?`<small>${esc(blk.author)}</small>`:''}</div>`;
 }

 if(blk.type=='synced'){
  const sb=SYNC_BLOCKS[blk.syncId];
  if(!sb)return`<div class="callout sync-blk"><div class="sync-badge"><span>🔄 Синхроблок «${esc(blk.syncId)}» не найден</span></div></div>`;
  return`<div class="callout ${sb.style=='brown'?'brown':''} sync-blk"><div class="sync-badge"><span>🔄 Синхроблок · ${esc(sb.title)}</span><button class="bgear" data-sync-ed="${esc(sb.id)}" title="Редактировать (обновится на всех страницах)">✏️</button></div><div>${fmtMiniText(sb.text)}</div></div>`;
 }
 if(blk.type=='html'){
  if(blk.text!=null)return`<div class="callout ${blk.style=='brown'?'brown':''}">${blk.title?`<b>${esc(blk.title)}</b><br>`:''}${fmtMiniText(blk.text)}</div>`;
  return sanitizeHtml(blk.content||'');
 }
 if(blk.type=='hub')return`<div class="row3">${(blk.groups||[]).map(g=>`<div class="callout"><b>${esc(g.title)}</b><div class="hub-links">${(g.pages||[]).map(pid=>{const p=P_MAP[pid];return p?`<a data-page="${pid}">${p.icon} ${esc(p.title)}</a>`:''}).join('')}</div></div>`).join('')}</div>`;
 if(blk.type=='core_bases'){
  return`<div class="bar" style="margin-bottom:10px"><button class="sm" id="new_base_btn">+ Новая база</button><button class="sm sec" id="ext_db_ai">✨ База AI</button><button class="sm sec" id="open_app_cfg">🛠 Конструктор контуров и тем</button></div>`
   +CONT.map(([h,l])=>`<details class="tg"><summary>${esc(h)} (${l.length})</summary><div class="hub-links">${l.map(n=>{const b=C.base(n);if(!b)return'';return`<a data-b="${n}"><span>${b.icon?b.icon+' ':''}№${n} ${esc(b.name)}</span><small>${C.list(n).length||''}</small></a>`}).join('')}</div></details>`).join('');
 }
 if(blk.type=='image'){
  const u=M.imgUrl(blk.url||'')||blk.url||'';
  if(!u)return`<div class="img-blk"><div class="empty-box">🖼️ Картинка / макет из Canva — добавь файл или ссылку в «✏️ Настроить страницу → Блоки»</div></div>`;
  const h=Number(blk.height)||220,fit=blk.fit=='contain'?'contain':'cover';
  const imgTag=`<img src="${esc(u)}" alt="${esc(blk.caption||'')}" style="height:${h}px;object-fit:${fit}">`;
  const lnk=(blk.link||'').trim();
  const body=lnk.startsWith('page:')?`<a class="img-lnk" data-page="${esc(lnk.slice(5))}">${imgTag}</a>`:(/^https?:\/\//.test(lnk)?`<a class="img-lnk" href="${esc(lnk)}" target="_blank" rel="noopener">${imgTag}</a>`:imgTag);
  return`<div class="img-blk">${body}${blk.caption?`<div class="img-cap"><span>${esc(blk.caption)}</span>${lnk?'<small>↗</small>':''}</div>`:''}</div>`;
 }
 if(blk.type=='embed'){
  const src=M.normalizeEmbedUrl(blk.url||'');
  if(!src)return`<div class="emb-blk"><div class="empty-box">🧩 Встройка (Canva / Indify / Spotify / YouTube) — вставь ссылку в «✏️ Настроить страницу → Блоки»</div></div>`;
  const h=Number(blk.height)||360;
  return`<div class="emb-blk"><div class="emb-bar"><span>🧩 ${esc(blk.title||'Встроенный макет / виджет')}</span><a href="${esc(src)}" target="_blank" rel="noopener">Открыть ↗</a></div><iframe src="${esc(src)}" style="height:${h}px" loading="lazy" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; fullscreen"></iframe></div>`;
 }
 if(blk.type=='ctabs'){
  const tabs=blk.tabs||[];if(!tabs.length)return'';
  const ti=Math.min(st.tabs['ct_'+key]||0,tabs.length-1);
  return`<div class="ctabs-box"><div class="tabs">${tabs.map((tb,i)=>`<button class="tab ${i==ti?'on':''}" data-tab="ct_${key}|${i}">${esc(tb.name||('Вкладка '+(i+1)))}</button>`).join('')}</div>${renderBlock(tabs[ti].block,key+'_ct'+ti)}</div>`;
 }
 if(blk.type=='widget'){
  if(blk.kind=='heatmap')return V6.renderHeatmap(st.hmSrc||'tonus',C);
  if(blk.kind=='prayer')return V6.renderPrayerWidget(APP_CFG,C,HELPER);
  if(blk.kind=='kbju')return V6T.renderTodayKBJUBar(APP_CFG,C);
  if(blk.kind=='reno_dash')return V6.renderRenoDashboard(C,HELPER);
  if(blk.kind=='review_insights')return V64.renderReviewInsights(C,HELPER);
  return M.renderAestheticWidget(blk,HELPER);
 }
 if(blk.type=='banner'){
  if(blk.style=='pill')return`<div class="ban-blk pill"><b>${esc(blk.title||'Раздел')}</b>${blk.subtitle?`<small>${esc(blk.subtitle)}</small>`:''}</div>`;
  return`<div class="ban-blk line"><span>${esc(blk.title||'Раздел')}</span></div>`;
 }
 if(blk.type=='row'){const cls=(blk.cols||[]).length>=3?'row3':'row2';return`<div class="${cls}">${(blk.cols||[]).map((c,i)=>`<div>${renderBlock(c,key+'_'+i)}</div>`).join('')}</div>`;}
 if(blk.type=='toggle'){
  const inner=(blk.blocks&&blk.blocks.length)?blk.blocks.map((b,i)=>renderBlock(b,key+'_t'+i)).join(''):(blk.text!=null?`<div class="callout brown">${fmtMiniText(blk.text)}</div>`:sanitizeHtml(blk.content||''));
  return`<details class="tg"><summary>${esc(blk.title)}</summary><div class="tgb">${inner}</div></details>`;
 }
 if(blk.type=='views'){
  const tabs=blk.tabs||[];if(!tabs.length)return'';
  const ti=Math.min(st.tabs[key]||0,tabs.length-1),tab=tabs[ti],vKey=key+'_'+ti;
  const bdef=C.base(tab.b);
  const addVals=tab.addVals||(tab.filter?FILTER_DEFAULTS[tab.filter]||{}:{});
  const acts=`<span class="blk-acts"><button class="bgear ${st.vbarOpen[vKey]?'on':''}" data-vbar="${esc(vKey)}" title="Поиск и фильтр по виду">🔍</button><button class="bgear" data-bcfg="${tab.b}" title="Свойства базы №${tab.b}">⚙️</button><a class="bref" data-b="${tab.b}" title="Открыть всю базу №${tab.b}">${bdef&&bdef.icon?bdef.icon+' ':''}№${tab.b} ↗</a><button class="badd" data-vadd="${tab.b}" data-vvals='${esc(JSON.stringify(addVals))}' title="Добавить запись в №${tab.b}">+</button></span>`;
  const tabsHtml=tabs.length>1?`<div class="tabs">${tabs.map((t,i)=>`<button class="tab ${i==ti?'on':''}" data-tab="${key}|${i}">${esc(t.name)}</button>`).join('')}</div>`:'';
  const body=renderView(tab,vKey);
  const cls=blk.style=='callout'?'callout brown':'blk';
  return`<div class="${cls}"><div class="blk-head">${blk.title?`<h4 class="lo-blk-title">${esc(blk.title)}</h4>`:'<span></span>'}${acts}</div>${blk.hint?`<div class="hint-line">${esc(blk.hint)}</div>`:''}${tabsHtml}${body}</div>`;
 }
 return'';
}

function renderCover(p){
 if(!p.cover)return'';
 const h=Number(p.coverH)||168;
 if(p.cover.startsWith('preset:'))return`<div class="pcover preset-${esc(p.cover.slice(7))}" style="height:${h}px"></div>`;
 if(p.cover.startsWith('media://'))return`<div class="pcover" data-media-id="${esc(p.cover.slice(8))}" data-media-var="full" style="height:${h}px;background-position:center ${Number(p.coverY||50)}%"></div>`;
 const u=M.imgUrl(p.cover)||p.cover;
 if(/^https?:\/\/|^data:image\//.test(u))return`<div class="pcover" style="height:${h}px;background-image:url('${esc(u)}');background-position:center ${Number(p.coverY||50)}%"></div>`;
 return'';
}

function renderBreadcrumbs(){
 const NH=window.LIFEOS_EXT_DASH&&LIFEOS_EXT_DASH.NavHistory;
 const navBtns=NH?`<span style="margin-right:6px"><button type="button" class="mini-btn" id="nav_back" title="Назад по истории" ${NH.canBack()?'':'disabled'}>◀</button><button type="button" class="mini-btn" id="nav_fwd" title="Вперёд по истории" ${NH.canForward()?'':'disabled'}>▶</button></span>`:'';
 if(st.view=='base'){
  const b=C.base(st.b);
  return`<div class="crumbs">${navBtns}<a data-page="P0">🥥 Главная</a> <span>/</span> <a data-page="8.2">🏛️ Архитектурное ядро</a> <span>/</span> <span>№${st.b} ${esc(b?b.name:'')}</span></div>`;
 }
 const p=P_MAP[st.page];if(!p||p.id=='P0')return'';
 const chain=[];let cur=p,guard=0;
 while(cur&&guard++<6){chain.unshift(cur);cur=cur.parent?P_MAP[cur.parent]:null}
 if(chain[0]&&chain[0].id!='P0'&&P_MAP['P0'])chain.unshift(P_MAP['P0']);
 return`<div class="crumbs">${navBtns}${chain.map((x,i)=>i==chain.length-1?`<span>${esc(x.icon||'')} ${esc(x.title)}</span>`:`<a data-page="${esc(x.id)}">${esc(x.icon||'')} ${esc(x.title)}</a>`).join(' <span>/</span> ')}</div>`;
}

function renderPage(){
 const p=P_MAP[st.page]||PAGES[0];if(!p)return;
 const mn=$('#main');if(mn)mn.dataset.pageId=p.id;
 applyBg(p);
 document.body.classList.toggle('quiet-mode',!!st.quietMode);
 document.body.classList.toggle('layout-mode',!!st.layoutMode&&!p.locked);
 if(APP_CFG.pinHash&&(APP_CFG.lockedPages||[]).includes(p.id)&&!st.pinUnlocked[p.id]){
  const d=st.pinBuf.length;
  $('#main').innerHTML=`${renderBreadcrumbs()}<div class="pin-gate">
   <div style="font-size:32px;margin-bottom:6px">🔐</div>
   <h3 style="margin-bottom:4px">${esc(p.icon||'')} ${esc(p.title)}</h3>
   <div class="cnt">Страница защищена ПИН-кодом</div>
   <div class="pin-dots">${[0,1,2,3].map(i=>`<span class="pin-dot ${i<d?'on':''}"></span>`).join('')}</div>
   <div class="pin-pad">${['1','2','3','4','5','6','7','8','9','⌫','0','✓'].map(k=>`<button data-pink="${k}">${k}</button>`).join('')}</div>
  </div>`;
  return;
 }
 const isFav=(APP_CFG.favorites||[]).includes(p.id);
 const linksHtml=(p.links||[]).map(pid=>{const x=P_MAP[pid];return x?`<a class="gw" data-page="${pid}">${x.icon} ${esc(x.title)}</a>`:''}).join('');
 const btnsHtml=(p.btns||[]).map(b=>b.tool?`<button class="sm sec" data-v6tool="${esc(b.tool)}">${esc(b.label)}</button>`:`<button class="sm" data-pbtn='${esc(JSON.stringify(b))}'>${esc(b.label)}</button>`).join('');
 const covHtml=renderCover(p);
 const iconImg=M.imgUrl(p.iconImg||'')||p.iconImg||'';
 const ovIcon=covHtml?`<div class="picon-ov">${iconImg?`<img src="${esc(iconImg)}" alt="">`:esc(p.icon||'🥥')}</div>`:'';
 const inlIcon=covHtml?'':(iconImg?`<img class="picon-inline" src="${esc(iconImg)}" alt=""> `:esc(p.icon||'')+' ');
 const gf=st.gflt[p.id]||{};
 const projs=C.list(7).filter(x=>x.v['Статус']!='Отменено');
 const gfltHtml=p.globalFilter?`<div class="gflt-bar">
  <b>🎛 Глобальный фильтр:</b>
  <input placeholder="Поиск по всем видам…" data-gf-q="${esc(p.id)}" value="${esc(gf.q||'')}">
  <input type="month" data-gf-ym="${esc(p.id)}" value="${esc(gf.ym||'')}" title="Месяц">
  <select data-gf-pr="${esc(p.id)}"><option value="">Все проекты</option>${projs.map(pr=>`<option value="${pr.id}" ${gf.proj==pr.id?'selected':''}>${esc(title(pr))}</option>`).join('')}</select>
  ${(gf.q||gf.ym||gf.proj)?`<button class="sm sec" data-gf-clr="${esc(p.id)}">Сброс</button>`:''}
 </div>`:'';
 const quietHtml=st.quietMode?`<div class="quiet-banner"><span>🌿 <b>Режим «Тихий день / Нет сил»</b> — скрыт весь лишний шум, оставлен только фокус и минимум дня.</span><button class="sm sec" id="quiet_off">Выйти</button></div>`:'';
 const lockHtml=p.locked?`<div class="lock-banner"><span>🔒 Страница защищена от случайных правок</span><button class="sm sec" data-plock="${esc(p.id)}">🔓 Разблокировать</button></div>`:'';
 const gCols=Number(p.gridCols)||1;
 const canvasToolbar=(st.layoutMode&&!p.locked)?`<div class="canvas-bar">
  <span class="cb-lbl">📐 Конструктор страницы:</span>
  <button type="button" class="mini-btn ${gCols===1?'pri':''}" data-pgrid="${esc(p.id)}|1">1 кол.</button>
  <button type="button" class="mini-btn ${gCols===2?'pri':''}" data-pgrid="${esc(p.id)}|2">2 кол.</button>
  <button type="button" class="mini-btn ${gCols===3?'pri':''}" data-pgrid="${esc(p.id)}|3">3 кол.</button>
  <span class="cb-sep"></span>
  <button type="button" class="mini-btn" data-paddblk="${esc(p.id)}|photo_strip">＋ 🖼 Фото-лента</button>
  <button type="button" class="mini-btn" data-paddblk="${esc(p.id)}|photo_cards">＋ 🗂 Карточки с фото</button>
  <button type="button" class="mini-btn" data-paddblk="${esc(p.id)}|flip_clock">＋ 🕰 Флип-часы</button>
  <button type="button" class="mini-btn" data-paddblk="${esc(p.id)}|quote_card">＋ ✨ Цитата</button>
  <span class="cb-sep"></span>
  <button type="button" class="mini-btn" data-pcov-media="${esc(p.id)}">🖼 Обложка из Медиатеки</button>
  <button type="button" class="mini-btn" data-pcov-clear="${esc(p.id)}">✕ Без обложки</button>
 </div>`:'';
 const blocksHtml=`<div class="page-canvas ${gCols===2?'grid-2':gCols===3?'grid-3':''}">`+(p.blocks||[]).map((b,i)=>{
  const inner=renderBlock(b,p.id+'_'+i);
  const isQuietHide=st.quietMode&&p.id=='P0'&&i>=4;
  const lay=b.layout||{};
  const al=lay.align||'full';
  const wd=lay.width||'100%';
  const sp=lay.spanAll?'span-all':'';
  const slotStyle=al==='full'?'':`max-width:${wd};`;
  const slotCls=`blk-slot al-${al} ${sp} ${isQuietHide?'quiet-hide':''}`;
  if(st.layoutMode&&!p.locked){
   return`<div class="page-blk-wrap ${slotCls}" style="${slotStyle}" draggable="true" data-drag-blk="${i}">
    <div class="blk-drag-bar">
     <span>⋮⋮ #${i+1} ${esc(b.title||b.type)}</span>
     <div class="blk-ctrl-grp">
      <button type="button" class="mini-btn ${al==='left'?'pri':''}" data-blay="${esc(p.id)}|${i}|align|left" title="Слева">⬅</button>
      <button type="button" class="mini-btn ${al==='center'?'pri':''}" data-blay="${esc(p.id)}|${i}|align|center" title="По центру экрана">⬛</button>
      <button type="button" class="mini-btn ${al==='right'?'pri':''}" data-blay="${esc(p.id)}|${i}|align|right" title="Справа">➡</button>
      <button type="button" class="mini-btn ${al==='full'?'pri':''}" data-blay="${esc(p.id)}|${i}|align|full" title="На всю ширину">↔</button>
      <select class="mini-btn" data-blay-w="${esc(p.id)}|${i}" title="Ширина блока" style="padding:1px 3px">
       ${['100%','75%','60%','48%','32%'].map(w=>`<option value="${w}" ${wd===w?'selected':''}>${w}</option>`).join('')}
      </select>
      ${gCols>1?`<button type="button" class="mini-btn ${lay.spanAll?'pri':''}" data-blay="${esc(p.id)}|${i}|span|toggle" title="Во всю ширину сетки">⊞</button>`:''}
      <button type="button" class="mini-btn" data-pblk-mv="${esc(p.id)}|${i}|-1" ${i==0?'disabled':''}>↑</button>
      <button type="button" class="mini-btn" data-pblk-mv="${esc(p.id)}|${i}|1" ${i==(p.blocks||[]).length-1?'disabled':''}>↓</button>
      <button type="button" class="mini-btn del" data-pblk-del="${esc(p.id)}|${i}" title="Удалить блок">✕</button>
     </div>
    </div>${inner}</div>`;
  }
  return`<section id="lo_blk_${esc(p.id)}_${i}" class="${slotCls}" style="${slotStyle}">${inner}</section>`;
 }).join('')+`</div>`;
 const secNav=(p.blocks||[]).map((b,i)=>b&&!b.hidden&&b.title?`<a class="lo-sec-link" data-jump-blk="lo_blk_${esc(p.id)}_${i}">${esc(b.title)}</a>`:'').filter(Boolean).join('');
 const secNavHtml=secNav?`<nav class="lo-sec-nav" aria-label="Разделы страницы">${secNav}</nav>`:'';
 $('#main').innerHTML=`
  ${renderBreadcrumbs()}${quietHtml}${lockHtml}
  <header class="phead lo-page-header">
   ${covHtml}${ovIcon}
   <div class="h1-row">
    <div class="lo-title-group">
     <h1>${inlIcon}${esc(p.title)}</h1>
     ${p.sub?`<p class="lo-page-sub">${esc(p.sub)}</p>`:''}
    </div>
    <div class="h1-acts">
     <button class="sm sec" data-undo-act="1" title="Отменить (Cmd+Z)" ${C.HIST.undo.length?'':'disabled'}>↩</button>
     <button class="sm sec" data-redo-act="1" title="Повторить (Cmd+Shift+Z)" ${C.HIST.redo.length?'':'disabled'}>↪</button>
     <button class="sm sec" data-v6tool="notifs" title="Центр уведомлений">🔔${PRO.unreadNotifCount()?`<span class="nf-badge">${PRO.unreadNotifCount()}</span>`:''}</button>
     <button class="sm sec" data-v6tool="planner" title="Умный планировщик дня">🧭</button>
     <button class="sm sec" data-v6tool="appearance" title="Настроить внешний вид">🎨</button>
     <button class="star-btn ${isFav?'on':''}" data-fav="${esc(p.id)}" title="${isFav?'Убрать из избранного':'В избранное'}">${isFav?'★':'☆'}</button>
     <button class="sm sec" data-plock="${esc(p.id)}" title="${p.locked?'Снять замок':'Заблокировать страницу'}">${p.locked?'🔒':'🔓'}</button>
     ${!p.locked?`<button class="sm ${st.layoutMode?'':'sec'}" id="tog_layout" title="Перетаскивать блоки прямо на странице">↕ Макет</button>`:''}
     ${!p.locked?`<button class="sm sec" data-pedit="${esc(p.id)}">✏️ Настроить</button>`:''}
     <details class="lo-more-menu">
      <summary class="sm sec" title="Дополнительные действия">⋯</summary>
      <div class="lo-more-pop">
       <button type="button" class="sm sec" data-v6tool="audit">📜 Журнал изменений</button>
       <button type="button" class="sm sec" data-ppres="${esc(p.id)}">📽 Презентация</button>
      </div>
     </details>
    </div>
   </div>
   ${(linksHtml||btnsHtml)?`<div class="lo-nav-strip">${linksHtml?`<div class="gws quiet-hide">${linksHtml}</div>`:''}${btnsHtml?`<div class="pbtns">${btnsHtml}</div>`:''}</div>`:''}
   ${secNavHtml}
   ${(p.ayat||p.mot)?`<div class="lo-editorial-note">${p.ayat?`<blockquote class="ayat">${esc(p.ayat)}</blockquote>`:''}${p.mot?`<div class="mot">${esc(p.mot)}</div>`:''}</div>`:''}
  </header>
  ${gfltHtml}${canvasToolbar}${blocksHtml}`;
}

function cols(n){const P=C.props(n).filter(p=>p.type=='title'||(st.showAllCols[n]?(p.type!='button'):(['Pinned','Show','Sidebar'].includes(p.vis)&&p.type!='button')));return st.showAllCols[n]?P:P.slice(0,12)}
function renderBase(){
 const n=st.b,b=C.base(n);if(!b)return;applyBg(null);
 // B21: PIN lock gate on protected databases
 if(APP_CFG.pinHash&&(APP_CFG.lockedBases||[]).includes(n)&&!st.pinUnlocked['b_'+n]){
  const d=st.pinBuf.length;
  $('#main').innerHTML=`${renderBreadcrumbs()}<div class="pin-gate">
   <div style="font-size:32px;margin-bottom:6px">🔐</div>
   <h3 style="margin-bottom:4px">${b.icon?esc(b.icon)+' ':''}№${n} ${esc(b.name)}</h3>
   <div class="cnt">База данных защищена ПИН-кодом</div>
   <div class="pin-dots">${[0,1,2,3].map(i=>`<span class="pin-dot ${i<d?'on':''}"></span>`).join('')}</div>
   <div class="pin-pad">${['1','2','3','4','5','6','7','8','9','⌫','0','✓'].map(k=>`<button data-pink="${k}">${k}</button>`).join('')}</div>
  </div>`;
  return;
 }
 const P=cols(n),q=st.q.toLowerCase(),sk='base_'+n;
 const bnf=st.baseNestedFilter&&st.baseNestedFilter[n];
 let R=C.list(n).filter(r=>(!q||title(r).toLowerCase().includes(q)||looksFor(r,q))&&(!bnf||evalNestedFilter(r,bnf)));
 // A3: Multi-sort support in renderBase
 if(Array.isArray(st.sort[sk]))R=V6.multiSort(R,st.sort[sk],C,LF);
 else if(!st.sort[sk])R=_sortByManualOrder(R);
 else R=sortRecords(R,sk);

 const total=R.length,lim=st.blimit||50,shown=R.slice(0,lim);
 const selIds=Object.keys(st.bulkSel).filter(id=>st.bulkSel[id]&&C.DB.rec[id]&&C.DB.rec[id].b==n);
 const stProp=C.props(n).find(p=>p.type=='status'||p.type=='select');
 const stOpts=stProp?(stProp.type=='status'?Object.values((stProp.opts&&stProp.opts.status)||{}).flat().map(x=>x[0]):(stProp.opts||[]).map(x=>x.name)):[];
 const bulkHtml=(selIds.length&&!b.locked)?`<div class="bulk-bar"><b>Выбрано: ${selIds.length}</b>`
  +(stProp?`<select id="bulk_val"><option value="">Изменить «${esc(stProp.name)}»…</option>${stOpts.map(o=>`<option>${esc(o)}</option>`).join('')}</select><button class="sm" id="bulk_apply" data-bp="${esc(stProp.name)}">Применить</button>`:'')
  +(C.pdef(n,'Дата')?`<button class="sm sec" id="bulk_today">📅 Дата = сегодня</button>`:'')
  +`<button class="sm sec" id="bulk_move">📦 Перенести</button><button class="sm danger" id="bulk_trash">🗑 В корзину</button><button class="sm sec" id="bulk_clr">Снять</button></div>`:'';

 const condCls=r=>V6.evalCondColor(r,{b:n},C,LF);
 // A4: Sub-items index for table & list
 const kidsByPar={},inSet=new Set(shown.map(r=>r.id));
 C.list(n).forEach(r=>{const pid=r.v&&r.v._parent;if(pid){(kidsByPar[pid]=kidsByPar[pid]||[]).push(r);}});
 const topShown=shown.filter(r=>!(r.v&&r.v._parent&&inSet.has(r.v._parent)));

 let body='';
 if(st.bmode=='dashboard'&&window.LIFEOS_EXT_DB)body=LIFEOS_EXT_DB.renderBaseDashboard({b:n},R,sk,{C,M,HELPER,esc,title});
 else if(st.bmode=='board'){const gp=C.props(n).find(p=>p.type=='status'||p.type=='select');body=gp?renderView({b:n,mode:'board',group:gp.name,cols:P.map(p=>p.name)},sk):'<div class="empty-box">Для доски добавьте свойство Статус или Список</div>';}
 else if(st.bmode=='calendar'){const dp=C.props(n).find(p=>p.type=='date');body=dp?renderView({b:n,mode:'calendar',dateProp:dp.name},sk):'<div class="empty-box">Для календаря добавьте свойство Дата</div>';}
 else if(st.bmode=='chart'){const gp=C.props(n).find(p=>p.type=='status'||p.type=='select'||p.type=='date'),np=C.props(n).find(p=>p.type=='number');body=M.renderChart({b:n,mode:'chart',chart:{type:'bar',x:gp?gp.name:'',y:np?np.name:'',agg:np?'sum':'count'}},R,HELPER);}
 else if(st.bmode=='timeline')body=M.renderTimeline({b:n},R,HELPER);
 else if(st.bmode=='feed')body=V6.renderFeedView({b:n},shown,{...HELPER,show,getCardImg,useP:P,condCls});
 else if(st.bmode=='map')body=V6.renderMapView({b:n},R,sk,HELPER);
 else if(st.bmode=='masonry')body=V6.renderMasonryView({b:n},shown,{...HELPER,show,getCardImg,useP:P,condCls});
 else if(!shown.length)body=`<div class="empty-box" ${!b.locked?`data-vadd="${n}" data-vvals="{}" style="cursor:pointer"`:''}>Пока пусто.${!b.locked?'<div style="margin-top:5px;color:var(--brown);font-size:12px">＋ Нажми сюда, чтобы создать первую запись</div>':''}</div>`;
 else if(st.bmode=='gallery')body=`<div class="gal">${shown.map(r=>{const img=getCardImg(r);return`<div class="card${condCls(r)}" ${!b.locked?`draggable="true" data-drag-rec="${r.id}|${esc(sk)}"`:''} data-r="${r.id}">${img?`<img class="card-img" src="${esc(img)}" alt="">`:''}<div class="ct">${esc(title(r))}</div><div class="cm">${P.slice(1).map(p=>`<div class="gr"><span class="gk">${esc(p.name)}:</span><span>${show(r,p,true)||'—'}</span></div>`).join('')}</div></div>`}).join('')}</div>`;
 else if(st.bmode=='list'){
  const lRow=(r,isSub)=>{
   const kids=kidsByPar[r.id]||[],exp=!!st.subExp[r.id];
   const expBtn=kids.length?`<span class="sub-exp" data-subexp="${r.id}">${exp?'▾':'▸'}</span>`:'';
   return`<div class="lrow${isSub?' sub-row':''}${condCls(r)}" data-r="${r.id}"><span class="lt">${expBtn}${esc(title(r))}${kids.length?`<span class="sub-cnt">${kids.length}</span>`:''}</span><span class="lm">${P.slice(1).map(p=>show(r,p,true)).filter(Boolean).join(' ')}</span></div>`
    +(exp?kids.map(k=>lRow(k,true)).join(''):'');
  };
  body=`<div class="lst">${topShown.map(r=>lRow(r,false)).join('')}</div>`;
 }else{
  // A2 + A3 + A4: Full table with Wrap, Freeze, Resize, Multi-Sort, Sub-items
  const sr=st.sort[sk],srArr=Array.isArray(sr)?sr:(sr?[sr]:[]);
  const wrapOn=!!st.tblWrap[sk],frzOn=!!st.tblFreeze[sk];
  const th=`<th style="width:28px"><input type="checkbox" class="icb" id="bulk_all" ${shown.length&&shown.every(r=>st.bulkSel[r.id])?'checked':''}></th>`
   +P.map(p=>{
    const si=srArr.findIndex(x=>x.col==p.name);
    const ind=si>=0?((srArr[si].dir=='desc'||srArr[si].dir<0)?' ↓':' ↑')+(srArr.length>1?(si+1):''):'';
    const cw=st.colW[sk+'|'+p.name];
    return`<th class="sortable" data-sort="${esc(sk)}|${esc(p.name)}" style="${cw?`width:${cw}px;min-width:${cw}px;max-width:${cw}px`:''}" title="Клик — сортировка · Shift+клик — мульти-сортировка">${esc(p.name)}${ind}<span class="col-resizer" data-col-rsz="${esc(sk)}|${esc(p.name)}"></span></th>`;
   }).join('');
  const rowHtml=(r,isSub)=>{
   const kids=kidsByPar[r.id]||[],exp=!!st.subExp[r.id];
   return`<tr class="${isSub?'sub-row':''}${condCls(r)}" ${!b.locked?`draggable="true" data-drag-rec="${r.id}|${esc(sk)}"`:''} data-r="${r.id}"><td onclick="event.stopPropagation()"><input type="checkbox" class="icb" data-bsel="${r.id}" ${st.bulkSel[r.id]?'checked':''}></td>`
    +P.map((p,ci)=>{
     const pref=(ci===0&&!isSub)?(kids.length?`<span class="sub-exp" data-subexp="${r.id}">${exp?'▾':'▸'}</span>`:''):'';
     const suff=(ci===0&&!isSub&&!b.locked)?(kids.length?`<span class="sub-cnt">${kids.length}</span>`:'')+`<button type="button" class="mini-btn sub-add" data-subadd="${r.id}" title="Добавить подзадачу">+</button>`:'';
     const cw=st.colW[sk+'|'+p.name];
     return`<td style="${cw?`width:${cw}px;max-width:${cw}px`:''}" ${isInlineEditable(p)?`data-cell="${r.id}|${esc(p.name)}" title="Двойной клик для редактирования"`:''}>${pref}${show(r,p,true)}${suff}</td>`;
    }).join('')+`</tr>`+(exp?kids.map(k=>rowHtml(k,true)).join(''):'');
  };
  const tTools=`<div style="display:flex;justify-content:flex-end;gap:5px;margin-bottom:4px">
   <button type="button" class="mini-btn ${wrapOn?'pri':''}" data-twrap="${esc(sk)}">↩ Перенос</button>
   <button type="button" class="mini-btn ${frzOn?'pri':''}" data-tfrz="${esc(sk)}">📌 Закрепить</button>
  </div>`;
  body=tTools+`<div class="tw${wrapOn?' tbl-wrap':''}${frzOn?' tbl-freeze':''}"><table><thead><tr>${th}</tr></thead><tbody>${topShown.map(r=>rowHtml(r,false)).join('')}</tbody>${calcFooter(P,R,true)}</table></div>`;
 }
 const more=total>lim&&st.bmode!='timeline'&&st.bmode!='map'?`<div class="more-row"><span>Показано ${shown.length} из ${total}</span><button class="sm sec" id="bmore">Показать ещё (+50)</button><button class="sm sec" id="ball">Все (${total})</button></div>`:'';
 const lockBanner=b.locked?`<div class="lock-banner"><span>🔒 База данных заблокирована от случайных изменений</span><button class="sm sec" data-block-db="${n}">🔓 Разблокировать</button></div>`:'';
 $('#main').innerHTML=`${renderBreadcrumbs()}${lockBanner}
 <header class="phead lo-db-header">
  <div class="h1-row">
   <div class="lo-title-group">
    <h1>${b.icon?esc(b.icon)+' ':''}${esc(b.name)} <small>№${n} · ${total} зап. · ${C.props(n).length} св.</small></h1>
   </div>
   <div class="h1-acts">
    <button class="sm sec" data-undo-act="1" title="Отменить (Cmd+Z)" ${C.HIST.undo.length?'':'disabled'}>↩</button>
    <button class="sm sec" data-redo-act="1" title="Повторить (Cmd+Shift+Z)" ${C.HIST.redo.length?'':'disabled'}>↪</button>
    <button class="sm sec" data-bcfg="${n}">⚙️ Свойства и шаблоны</button>
    <details class="lo-more-menu">
     <summary class="sm sec">⋯ Инструменты</summary>
     <div class="lo-more-pop">
      <button type="button" class="sm sec" id="ext_pivot">📊 Сводная (Pivot)</button>
      <button type="button" class="sm sec" id="ext_form">📝 Форма ввода</button>
      <button type="button" class="sm sec" id="ext_db_layout">⚙️ Макет базы</button>
      <button type="button" class="sm sec" id="ext_nfilter">🎛 Фильтры AND/OR</button>
      <button type="button" class="sm sec" id="ext_sprints">🏃 Спринты</button>
      <button type="button" class="sm sec" data-v6tool="audit">📜 Журнал</button>
     </div>
    </details>
   </div>
  </div>
  ${b.desc?`<div class="db-desc">${fmtMiniText(b.desc)}</div>`:''}
 </header>
 <div class="bar lo-db-bar">
  <div class="lo-bar-primary">
   <input id="q" placeholder="Поиск по названию и тексту…" value="${esc(st.q)}">
   ${!b.locked?`<button id="add">+ Новая запись</button>`:''}
   <select id="bmode"><option value="table" ${st.bmode=='table'?'selected':''}>Таблица</option><option value="board" ${st.bmode=='board'?'selected':''}>Доска</option><option value="calendar" ${st.bmode=='calendar'?'selected':''}>Календарь</option><option value="timeline" ${st.bmode=='timeline'?'selected':''}>Таймлайн</option><option value="gallery" ${st.bmode=='gallery'?'selected':''}>Галерея</option><option value="list" ${st.bmode=='list'?'selected':''}>Список</option><option value="chart" ${st.bmode=='chart'?'selected':''}>График</option><option value="dashboard" ${st.bmode=='dashboard'?'selected':''}>Панель</option><option value="feed" ${st.bmode=='feed'?'selected':''}>Лента</option><option value="map" ${st.bmode=='map'?'selected':''}>Карта</option><option value="masonry" ${st.bmode=='masonry'?'selected':''}>Плитка</option></select>
  </div>
  <div class="lo-bar-secondary">
   <button class="sm sec" data-allcols="${n}">${st.showAllCols[n]?'📐 Компактно':'📐 Все колонки'}</button>
   <button class="sm sec" data-block-db="${n}">${b.locked?'🔒 Заблокирована':'🔓 Замок'}</button>
   ${!b.locked?`<button id="csv_imp" class="sm sec">⬆ CSV</button>`:''}
   <button id="csv" class="sm sec">⬇ CSV</button>
  </div>
 </div>
 ${bulkHtml}${body}${more}
 ${!b.locked?`<form class="qadd" data-qa="${n}" data-qav='{}'><input placeholder="+ Быстро добавить запись в №${n} и нажать Enter…"></form>`:''}`;
}

function buildNavTree(){
 const hidden=new Set(APP_CFG.hiddenPages||[]);
 const SIMPLE_IDS=new Set(['P0','P1','1.1','1.3','1.4','4.1']);
 const visPages=PAGES.filter(p=>!hidden.has(p.id)&&!p.archived&&(!APP_CFG.simpleMode||SIMPLE_IDS.has(p.id)));
 const favs=(APP_CFG.favorites||[]).map(id=>P_MAP[id]).filter(p=>p&&!hidden.has(p.id)&&!p.archived);
 let h='';
 if(favs.length){
  h+=`<div class="nav-favs-wrap"><div class="grp">⭐ Избранное</div>`+favs.map(p=>`<div class="nav-row"><span class="chev" style="visibility:hidden">·</span><a data-page="${esc(p.id)}" class="${st.view=='page'&&st.page==p.id?'on':''}">${esc(p.icon||'')} ${esc(p.title)}</a></div>`).join('')+`</div>`;
 }
 h+=`<div class="grp">Навигация</div>`;
 const visIds=new Set(visPages.map(p=>p.id));
 const roots=visPages.filter(p=>!p.parent||!visIds.has(p.parent));
 const byParent={};
 visPages.filter(p=>p.parent&&visIds.has(p.parent)).forEach(p=>{(byParent[p.parent]=byParent[p.parent]||[]).push(p)});
 const hasActiveDesc=(pid)=>{const ks=byParent[pid]||[];return ks.some(k=>(st.view=='page'&&k.id==st.page)||hasActiveDesc(k.id));};
 const renderNode=(p,depth)=>{
  if(depth>6)return'';
  const kids=byParent[p.id]||[],open=st.expGrp[p.id]||hasActiveDesc(p.id);
  const pinIco=(APP_CFG.pinHash&&(APP_CFG.lockedPages||[]).includes(p.id))?' 🔐':'';
  let out=`<div class="nav-row">${kids.length?`<span class="chev" data-chev="${esc(p.id)}">${open?'▾':'▸'}</span>`:`<span class="chev" style="visibility:hidden">·</span>`}<a data-page="${esc(p.id)}" class="${st.view=='page'&&st.page==p.id?'on':''}">${esc(p.icon||'')} ${esc(p.title)}${pinIco}</a></div>`;
  if(kids.length&&open)out+=`<div class="nav-sub">${kids.map(k=>renderNode(k,depth+1)).join('')}</div>`;
  return out;
 };
 h+=roots.map(p=>renderNode(p,0)).join('');
 if(APP_CFG.simpleMode)h+=`<div class="simple-pill" id="simple_off">🌱 Простой режим (6 разделов)<br><b>Показать все ${PAGES.filter(p=>!p.archived).length} разделов →</b></div>`;
 return h;
}

function side(){
 const sb=document.getElementById('side');
 if(sb&&window.LIFEOS_EXT_STRUCT&&LIFEOS_EXT_STRUCT.bindSidebarPointerDnD){
  LIFEOS_EXT_STRUCT.bindSidebarPointerDnD(sb,()=>({pages:window.PAGES,pageOrder:APP_CFG.pageOrder}),(nextOrder)=>{
   APP_CFG.pageOrder=nextOrder;saveAppMeta();side();save();
  });
 }
 const sd=$('#side');sd.className=st.sideOpen?'open':'';
 const ov=$('#side-ov');if(ov)ov.className=st.sideOpen?'open':'';
 if(sd&&!sd._scrBound){sd._scrBound=true;sd.addEventListener('scroll',()=>{try{sessionStorage.setItem('lifeos_side_scroll',String(sd.scrollTop));}catch(e){}},{passive:true});}
 const _prevSideScroll=sd?(sd.scrollTop||Number(sessionStorage.getItem('lifeos_side_scroll')||0)):0;
 const trCnt=C.listTrashed().length;
 sd.innerHTML=`<div class="top"><div>${esc(APP_CFG.icon||'🥥')} ${esc(APP_CFG.title||'Life OS v6.8.0')}<small>${esc(getSubtitle())}</small></div>
  <span style="display:flex;gap:4px"><button class="icon-btn" id="dark_tog" title="Тёмная / светлая тема">${APP_CFG.darkMode?'☀️':'🌙'}</button><button class="icon-btn" id="mclose" style="display:${st.sideOpen?'inline-block':'none'}">✕</button></span></div>
 <div class="side-search"><button id="qf_open"><span>🔍 Поиск…</span><kbd>⌘K</kbd></button></div>
 <div class="foot lo-side-tools">
  <button id="open_tools_hub">✨ Инструменты</button>
  <button data-v6tool="ai" title="ИИ-ассистент Gemini">✨ ИИ</button>
  <button data-v6tool="appearance" title="Внешний вид">🎨 Вид</button>
  <button data-v6tool="notifs" title="Уведомления">🔔${PRO.unreadNotifCount()?`<span class="nf-badge">${PRO.unreadNotifCount()}</span>`:''}</button>
  <button id="sopen" title="Синхронизация">☁️</button>
  <button id="open_trash" title="Корзина">🗑${trCnt?' '+trCnt:''}</button>
  <details class="lo-side-more">
   <summary>⋯ Ещё</summary>
   <div class="lo-side-more-grid">
    <button id="open_voice">🎙 Голос</button>
    <button id="quiet_tog">🌿 Тихий</button>
    <button id="simple_tog">🌱 Простой</button>
    <button data-v6tool="media">🖼 Медиа</button>
    <button id="ext_ai_studio">🧠 Студия</button>
    <button id="ext_io_hub">🔌 API</button>
    <button id="ext_ui_sec">🛡 UI/Сек.</button>
    <button data-v6tool="planner">🧭 План</button>
    <button data-v6tool="audit">📜 Аудит</button>
    <button data-v6tool="health">🩺 Здоровье</button>
    <button id="nav_compact_tog">◫ Меню</button>
    <button id="open_app_cfg">🛠 Настр.</button>
    <button id="ext_toc">📑 Оглавл.</button>
    <button id="ext_pghist">🕒 Ист. стр.</button>
    <button id="ext_pgtrash">🗑 Корз. стр.</button>
    <button id="ext_struct">🧱 Блоки</button>
    <button id="undo_btn" ${C.HIST.undo.length?'':'disabled'}>↩ Отмена</button>
    <button id="redo_btn" ${C.HIST.redo.length?'':'disabled'}>↪ Повтор</button>
   </div>
  </details>
 </div>
 <div class="sync-bar"><span id="sdot" class="sdot ${syncState.status}"></span><span id="stxt">${esc(syncState.text)}</span><span id="save_ind" class="save-ind">💾 Сохранено</span><button class="pull-btn" id="spull" title="Синхронизировать с Google">↻</button></div>`
 +buildNavTree();
 const mb=$('#mbar');
 if(mb){
  const curTitle=st.view=='page'?(P_MAP[st.page]?(P_MAP[st.page].icon||'')+' '+P_MAP[st.page].title:'Life OS'):((C.base(st.b)&&C.base(st.b).icon?C.base(st.b).icon+' ':'')+'№'+st.b+' '+(C.base(st.b)?C.base(st.b).name:''));
  mb.innerHTML=`<button class="icon-btn" id="mopen">☰</button><b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(curTitle)}</b><span style="display:flex;gap:3px;flex:none"><button class="icon-btn" data-undo-act="1" title="Отменить" ${C.HIST.undo.length?'':'disabled'}>↩</button><button class="icon-btn" data-redo-act="1" title="Повторить" ${C.HIST.redo.length?'':'disabled'}>↪</button><button class="icon-btn" id="mpull" title="Синхронизировать">↻</button></span>`;
 }
 const bn=$('#bnav');
 if(bn){
  bn.innerHTML=`
   <button data-page="P0" class="${st.view=='page'&&st.page=='P0'?'on':''}"><span class="bi">🥥</span><span>Главная</span></button>
   <button data-page="P1" class="${st.view=='page'&&st.page=='P1'?'on':''}"><span class="bi">🤍</span><span>Дела</span></button>
   <button id="bn_add" class="bn-add"><span class="bi">＋</span><span>Ввод</span></button>
   <button id="bn_qf"><span class="bi">🔍</span><span>Поиск</span></button>
   <button id="bn_menu"><span class="bi">☰</span><span>Меню</span></button>`;
 }
 if(sd&&_prevSideScroll>0)sd.scrollTop=_prevSideScroll;
}

function ed(r,p){
 const v=r.v[p.name],N=esc(p.name),a=`data-p="${N}"`;
 switch(p.type){
  case'title':case'url':case'phone_number':return`<input ${a} value="${esc(v||'')}">`;
  case'email':return`<div class="file-row"><input type="email" ${a} value="${esc(v||'')}" placeholder="name@example.com">${v?`<a class="sm sec" style="text-decoration:none;padding:5px 8px;border-radius:7px" href="mailto:${esc(v)}">✉️</a>`:''}</div>`;
  case'unique_id':return`<div class="ro"><code class="rb-code">${esc(v||'Авто')}</code> <small class="cnt">(автонумерация)</small></div>`;
  case'person':return`<input ${a} value="${esc(v||'')}" placeholder="Имя пользователя или группы">`;
  case'place':return`<div class="file-row"><input ${a} value="${esc(v||'')}" placeholder="Адрес или место">${v?`<a class="sm sec" style="text-decoration:none;padding:5px 8px;border-radius:7px" target="_blank" href="https://maps.google.com/?q=${encodeURIComponent(v)}">📍</a>`:''}</div>`;
  case'created_by':case'last_edited_by':return`<div class="ro">👤 ${esc(C.get(r,p.name)||'Я')}</div>`;
  case'files':case'file':{
   const fs=V6.parseFiles(v);
   const gal=fs.length?`<div class="mfile-grid">${fs.map((fi,i)=>{const iu=M.imgUrl(fi.url);return`<div class="mfile-item">${iu?`<img src="${esc(iu)}" alt="" onclick="window.open('${esc(fi.url)}','_blank')">`:`<div class="mfile-doc" onclick="window.open('${esc(fi.url)}','_blank')">📎</div>`}<div class="mfile-nm" title="${esc(fi.name)}">${esc(fi.name)}</div><div class="mfile-acts"><button type="button" data-mf-mv="${r.id}|${N}|${i}|-1" ${i==0?'disabled':''}>◀</button><button type="button" data-mf-del="${r.id}|${N}|${i}">✕</button><button type="button" data-mf-mv="${r.id}|${N}|${i}|1" ${i==fs.length-1?'disabled':''}>▶</button></div></div>`}).join('')}</div>`:'';
   return`<div class="file-row"><input placeholder="Вставь URL и нажми «+» или загрузи файл 📤" data-mf-inp="${r.id}|${N}"><button type="button" class="sm sec" data-mf-add="${r.id}|${N}">+</button><button type="button" class="sm sec" data-upfile="prop|${N}" title="Загрузить фото или PDF">📤</button></div>${gal}`;
  }
  case'text':return`<textarea ${a}>${esc(v||'')}</textarea>`;
  case'number':return`<input type="number" step="any" ${a} value="${v??''}">`;
  case'checkbox':return`<input type="checkbox" class="icb" ${a} ${v?'checked':''}>`;
  case'select':{
   const opts=p.opts||[],cur=v||'';
   const extra=cur&&!opts.some(o=>o.name==cur)?`<option selected>${esc(cur)}</option>`:'';
   return`<select ${a}><option value=""></option>${opts.map(o=>`<option ${o.name==cur?'selected':''}>${esc(o.name)}</option>`).join('')}${extra}</select><div class="custom-opt"><input placeholder="+ свой вариант для «${N}»" data-copt="${r.b}|${N}"><button type="button" class="sm sec" data-copt-add="${r.b}|${N}">Добавить</button></div>`;
  }
  case'status':{const g=(p.opts&&p.opts.status)||{},cur=C.get(r,p.name);return`<select ${a}>${Object.values(g).flat().map(o=>`<option ${o[0]==cur?'selected':''}>${esc(o[0])}</option>`).join('')}</select>`}
  case'multi_select':{
   const opts=p.opts||[],cur=v||[],extras=cur.filter(x=>!opts.some(o=>o.name==x)).map(x=>({name:x}));
   return [...opts,...extras].map(o=>`<label class="mc"><input type="checkbox" class="icb" data-m="${N}" value="${esc(o.name)}" ${cur.includes(o.name)?'checked':''}>${esc(o.name)}</label>`).join('');
  }
  case'date':{const d=v||{};return`<input type="date" data-dp="${N}" data-k="s" value="${(d.s||'').slice(0,10)}"> ${p.time?`<input type="time" data-dp="${N}" data-k="t" value="${(d.s||'').slice(11,16)}">`:''} <small>до</small> <input type="date" data-dp="${N}" data-k="e" value="${(d.e||'').slice(0,10)}">`}
  case'relation':{
   const cur=v||[],tb=C.base(p.target);
   return`<div class="rel-chips">${cur.map(x=>`<span class="chip rel" data-open="${x}">${esc(C.DB.rec[x]?title(C.DB.rec[x]):'⏳')} <b data-un="${N}|${x}">×</b></span>`).join('')}</div>
   <div class="rel-pick">
    <input class="rel-q" data-rel-q="${N}|${p.target}" placeholder="🔍 Поиск или создать в №${p.target} ${esc(tb?tb.name:'')}${p.limit==1?' (одна)':''}…">
    <div class="rel-dd" data-rel-dd="${N}|${p.target}"></div>
   </div>`;
  }
  case'button':return`<button data-btn="${N}" class="act">${esc(p.name)}</button><small class="hint">${esc((p.action||'').slice(0,120))}</small>`;
  default:return`<div class="ro" data-ro="${N}">${show(r,p)}</div>`;
 }
}

function renderChildViews(r){
 const cvs=window.CHILD_VIEWS[String(r.b)];if(!cvs||!cvs.length)return'';
 let h=`<div class="cv-box">`;
 cvs.forEach(cv=>{
  if(!C.base(cv.b))return;
  if(!PRO.ACCESS.canAccessBase(cv.b,APP_CFG,st)){h+=`<div class="cv-head"><span>🔐 ${esc(cv.title)} (закрыто ПИН)</span></div>`;return;}
  const items=C.list(cv.b).filter(x=>(x.v[cv.rel]||[]).includes(r.id));
  const av={...(cv.vals||{})};av[cv.rel]=[r.id];
  h+=`<div class="cv-head"><span>${esc(cv.title)} (${items.length})</span><button class="badd" data-vadd="${cv.b}" data-vvals='${esc(JSON.stringify(av))}'>+</button></div>`;
  if(items.length)h+=items.slice(0,30).map(x=>`<div class="cv-item" data-open="${x.id}"><span>${esc(title(x))}</span><span>${(cv.cols||[]).slice(1,3).map(cn=>show(x,C.pdef(cv.b,cn),true)).filter(Boolean).join(' ')}</span></div>`).join('');
 });
 return h+`</div>`;
}


function renderPageBacklinks(pid){
 if(!pid)return'';
 const hits=[];
 Object.values(C.DB.rec||{}).forEach(r=>{
  if(!r||r.b<=0||(r.v&&r.v._trashed))return;
  const body=String(r.v._body||'');
  if(body.includes('[[page:'+pid+']]')||body.includes('page:'+pid))hits.push(r);
 });
 if(!hits.length)return'';
 return`<div class="cv-box"><div class="cv-head"><span>↩ Обратные ссылки на страницу (${hits.length})</span></div>${hits.slice(0,20).map(r=>`<div class="cv-item" data-open="${r.id}"><span>${esc(title(r))}</span><span class="cnt">№${r.b}</span></div>`).join('')}</div>`;
}

function renderBacklinks(r){
 const hits=[];
 userRecords().forEach(o=>{
  if(o.id==r.id||!PRO.ACCESS.canAccessRecord(o,APP_CFG,st))return;
  const b=C.base(o.b);if(!b)return;
  const relHit=b.props.find(p=>p.type=='relation'&&Array.isArray(o.v[p.name])&&o.v[p.name].includes(r.id));
  const bodyHit=typeof o.v._body=='string'&&o.v._body.includes('(rec:'+r.id+')');
  if(relHit||bodyHit)hits.push({o,via:relHit?relHit.name:'@упоминание'});
 });
 if(!hits.length)return'';
 return`<details class="tg" style="margin-top:12px"><summary>🔗 Ссылаются сюда (${hits.length})</summary><div class="tgb">${hits.slice(0,30).map(({o,via})=>`<div class="cv-item" data-open="${o.id}"><span>${esc(title(o))}</span><small class="cnt">№${o.b} · ${esc(via)}</small></div>`).join('')}</div></details>`;
}

function panel(){
 if(st.open&&C.DB.rec[st.open]&&C.DB.rec[st.open].b>0)_addRecentRec(st.open);
 const r=C.DB.rec[st.open],el=$('#panel'),pov=$('#panel-ov');
 if(!r||r.b<=0||(r.v&&r.v._trashed)){el.className='';el.innerHTML='';if(pov)pov.className='';return}
 const b=C.base(r.b);if(!b){el.className='';return}
 // B21: Prevent viewing record from PIN-locked base until unlocked
 if(APP_CFG.pinHash&&(APP_CFG.lockedBases||[]).includes(r.b)&&!st.pinUnlocked['b_'+r.b]){
  st.open=null;el.className='';el.innerHTML='';if(pov)pov.className='';
  toast('🔐 База №'+r.b+' закрыта ПИН-кодом — открой её и введи ПИН','err');return;
 }
 const locked=!!b.locked;
 const prevScroll=el.scrollTop;
 el.className='on'+(st.peekMode=='center'?' center':st.peekMode=='full'?' full':'');
 if(pov)pov.className=(st.peekMode=='center')?'on':'';
 const P=C.props(r.b).filter(p=>p.vis!='Hide');
 const mainF=[],hweF=[];
 P.forEach(p=>{const isEmp=p.type=='relation'?!(r.v[p.name]||[]).length:LF.isE(C.get(r,p.name));if(p.vis=='HWE'&&p.type!='title'&&isEmp)hweF.push(p);else mainF.push(p)});
 const tpls=b.templates||[];
 const tplBar=(!locked&&tpls.length>0)?`<div class="tpl-bar"><span>Шаблон:</span><select id="tpl_sel"><option value="">— применить живой шаблон —</option>${tpls.map((t,i)=>`<option value="${i}">${esc(t.name)}</option>`).join('')}</select></div>`:'';
 const fhtml=p=>`<div class="f"><label><span>${esc(p.name)}${p.note&&p.note!='—'?` <small style="opacity:.7">(${esc(p.note)})</small>`:''}</span><em>${p.type}</em></label>${locked?`<div class="ro">${show(r,p,false)||'—'}</div>`:ed(r,p)}</div>`;

 // A10: Custom Record Layout Sections (if defined on base)
 let propsHtml='';
 if(Array.isArray(b.recLayout)&&b.recLayout.length){
  const used=new Set();
  propsHtml=b.recLayout.map(sec=>{
   const sp=(sec.props||[]).map(nm=>C.pdef(r.b,nm)).filter(p=>p&&p.vis!='Hide');
   sp.forEach(p=>used.add(p.name));
   if(!sp.length)return'';
   const inner=sp.map(fhtml).join('');
   return sec.collapsed?`<details class="tg"><summary>${esc(sec.title||'Раздел')} (${sp.length})</summary><div class="tgb">${inner}</div></details>`
    :`<div class="bsec"><h4>${esc(sec.title||'Раздел')}</h4>${inner}</div>`;
  }).join('');
  const rest=P.filter(p=>!used.has(p.name));
  if(rest.length)propsHtml+=`<details class="tg"><summary>Остальные поля (${rest.length})</summary><div class="tgb">${rest.map(fhtml).join('')}</div></details>`;
 }else{
  propsHtml=mainF.map(fhtml).join('')+(hweF.length?`<details class="tg"><summary>+ Пустые поля и связи (${hweF.length})</summary><div class="tgb">${hweF.map(fhtml).join('')}</div></details>`:'');
 }

 const ED=window.LIFEOS_EDITOR,ED_API=ED?{C,esc,title,all,panel,save,toast,get APP_CFG(){return APP_CFG;},get st(){return st;},get P_MAP(){return P_MAP;},createSubpageQuick:(nm,pid)=>createSubpageQuick(nm,pid),PRO,V4MOD:M,V6,SLASH_CMDS}:null;if(ED)ED.wireBlockEditor(ED_API);
 const effBodyMode=locked?'preview':st.bodyMode;
 const bodyHtml=effBodyMode=='blocks'&&ED?ED.renderBlockEditor(r,ED_API):(effBodyMode=='edit'?`<textarea id="rb_ta" class="body-ed" data-body="1" placeholder="Пиши текст, / для блоков (или /page для подстраницы), @ для ссылки на запись…">${esc(r.v._body||'')}</textarea><div id="rb_pop_wrap"></div>`:V6.renderRichBodyV6(r.v._body||'',HELPER));

 const rcov=getCardImg(r);
 const lockHtml=locked?`<div class="lock-banner"><span>🔒 База заблокирована (только чтение)</span><button class="sm sec" data-block-db="${r.b}">🔓 Снять</button></div>`:'';
 el.innerHTML=`${rcov?`<img class="rec-cover" src="${esc(rcov)}" alt="">`:''}${lockHtml}<div class="ph"><b>${b.icon?esc(b.icon)+' ':''}№${r.b} ${esc(b.name)}</b><span class="ph-acts">
  ${!locked?`<button class="sm sec" data-upfile="reccov|${r.id}" title="Загрузить обложку карточки">🖼</button>`:''}
  ${(!locked&&r.v._cover)?`<button class="sm sec" id="clr_reccov" title="Убрать обложку">✕🖼</button>`:''}
  <button class="sm ${st.peekMode=='side'?'':'sec'}" data-peek="side" title="Side peek">◧</button>
  <button class="sm ${st.peekMode=='center'?'':'sec'}" data-peek="center" title="Center peek">▢</button>
  <button class="sm ${st.peekMode=='full'?'':'sec'}" data-peek="full" title="На весь экран">⛶</button>
  <button class="sm sec" data-bcfg="${r.b}" title="Свойства и раскладка базы">⚙️</button>
  ${r.b==1?`<button class="sm sec" data-v6focus="${r.id}" title="Фокус-таймер Помодоро">🍅</button>`:''}
  ${r.b==11?`<button class="sm sec" data-v6split="${r.id}" title="Разделить чек">✂️</button>`:''}
  ${r.b==13?`<button class="sm sec" data-v6debt="${r.id}" title="Калькулятор досрочного погашения">🧮</button>`:''}
  ${r.b==32?`<button class="sm sec" data-v6gym="${r.id}" title="Режим в спортзале">🏋️</button>`:''}
  <button class="sm sec" id="rec_hist" title="История версий (A19)">🕒</button><button class="sm sec" id="rec_copy_lnk" title="Копировать ссылку на запись">🔗</button><button class="sm sec" id="rec_rel_chain" title="Цепочка связей (Relation)">🕸</button>
  ${!locked?`<button class="sm sec" id="rec_arch" title="В архив (A18)">📦</button><button class="sm sec" id="dup" title="Дублировать">⧉</button><button class="sm danger" id="del" title="В корзину">🗑</button>`:''}
  <button class="sm sec" id="x">✕</button></span></div>`
  +tplBar
  +`<div class="tabs" style="margin-bottom:10px">${[['all','Всё'],['props','Свойства'],['note','Заметка'],['links','Связи и комм.']].map(([tk,tl])=>`<button class="tab ${st.recTab==tk?'on':''}" data-rectab="${tk}">${tl}</button>`).join('')}</div>`
  +((st.recTab=='all'||st.recTab=='props')?(propsHtml+(r.b==27?V6T.renderPortionScaler(r,st.pMult):'')):'')
  +((st.recTab=='all'||st.recTab=='note')?`<div class="rb-box"><div class="rb-bar"><span style="font-size:12px;font-weight:600;color:var(--brown-d)">📝 Тело страницы</span>
    <span class="rb-tools">
     <button type="button" class="mini-btn ${effBodyMode=='preview'?'pri':''}" data-bmode-t="preview">👁 Просмотр</button>
     ${!locked?`<button type="button" class="mini-btn ${effBodyMode=='blocks'?'pri':''}" data-bmode-t="blocks">🧩 Блоки</button><button type="button" class="mini-btn ${effBodyMode=='edit'?'pri':''}" data-bmode-t="edit">✏️ Markdown</button>`:''}
     ${(effBodyMode=='blocks'||effBodyMode=='edit')?`<span class="rb-sep"></span><button type="button" class="mini-btn" data-be-fmt="bold" title="Жирный (Cmd+B)"><b>B</b></button><button type="button" class="mini-btn" data-be-fmt="italic" title="Курсив (Cmd+I)"><i>I</i></button><button type="button" class="mini-btn" data-be-fmt="strike" title="Зачёркнутый"><s>S</s></button><button type="button" class="mini-btn" data-be-fmt="code" title="Код">&lt;/&gt;</button><button type="button" class="mini-btn" data-be-fmt="link" title="Ссылка (Cmd+K)">🔗</button><button type="button" class="mini-btn" data-be-cmt-sel="1" title="Комментарий к выделенному фрагменту">💬</button>`:''}
     ${effBodyMode=='blocks'?`<span class="rb-sep"></span><button type="button" class="mini-btn" data-be-qadd="h2">H2</button><button type="button" class="mini-btn" data-be-qadd="todo">☑️</button><button type="button" class="mini-btn" data-be-qadd="toggle">▸</button><button type="button" class="mini-btn" data-be-qadd="cols" title="Колонки">▥</button><button type="button" class="mini-btn" data-be-qadd="table">📊</button><button type="button" class="mini-btn" data-be-qadd="code">💻</button><button type="button" class="mini-btn" data-be-qadd="math">∑</button><button type="button" class="mini-btn" data-be-qadd="mermaid">📐</button><button type="button" class="mini-btn" id="rb_subpage">📄 Подстр.</button><button type="button" class="mini-btn" data-upfile="body|1">🖼️</button>`:''}
     ${effBodyMode=='edit'?`<button type="button" class="mini-btn" data-rb-ins="## Заголовок\\n">H2</button><button type="button" class="mini-btn" data-rb-ins="- [ ] ">☑️</button><button type="button" class="mini-btn" data-rb-ins="> [!toggle] Заголовок\\n  Текст внутри\\n">▸</button><button type="button" class="mini-btn" data-rb-blk="up">↑</button><button type="button" class="mini-btn" data-rb-blk="dn">↓</button><button type="button" class="mini-btn" data-rb-blk="dup">⧉</button><button type="button" class="mini-btn del" data-rb-blk="del">✕</button><button type="button" class="mini-btn" data-rb-ins="| Кол 1 | Кол 2 |\\n| --- | --- |\\n| ... | ... |\\n">📊</button><button type="button" class="mini-btn" data-rb-ins="\`\`\`js\\n// код\\n\`\`\`\\n">💻</button><button type="button" class="mini-btn" data-rb-ins="[TOC]\\n">📑</button><button type="button" class="mini-btn" id="rb_subpage">📄 Подстр.</button><button type="button" class="mini-btn" data-upfile="body|1">🖼️</button><button type="button" class="mini-btn" id="rb_mention">@</button>`:''}
    </span></div>${bodyHtml}</div>`:'')
  +((st.recTab=='all'||st.recTab=='links')?(()=>{
   const subs=C.list(r.b).filter(x=>x.v&&x.v._parent==r.id);
   const par=r.v&&r.v._parent?C.DB.rec[r.v._parent]:null;
   const subHtml=`<div class="cv-box"><div class="cv-head"><span>↳ Подзадачи / Подэлементы (${subs.length})</span>${!locked?`<button class="sm sec" data-subadd="${r.id}">+ Подэлемент</button>`:''}</div>${par?`<div class="cnt" style="margin-bottom:5px">Родитель: <span class="chip rel" data-open="${par.id}">↑ ${esc(title(par))}</span></div>`:''}${subs.map(s=>`<div class="cv-item" data-open="${s.id}"><span>${esc(title(s))}</span><span class="cnt">${esc(s.v['Статус']||'')}</span></div>`).join('')||'<div class="cnt">Нет подэлементов</div>'}</div>`;
   const deps=Array.isArray(r.v._dependsOn)?r.v._dependsOn:[];
   const depOpts=C.list(r.b).filter(x=>x.id!=r.id&&!deps.includes(x.id)).slice(0,40);
   const depHtml=`<div class="cv-box"><div class="cv-head"><span>🔗 Зависит от (выполняется после)</span></div><div class="rel-chips">${deps.map(did=>{const dr=C.DB.rec[did];return dr?`<span class="chip rel" data-open="${did}">${esc(title(dr))}${!locked?` <b data-dep-rm="${r.id}|${did}">×</b>`:''}</span>`:''}).join('')}</div>${!locked?`<select data-dep-add="${r.id}" style="width:100%;padding:5px;border:1px solid var(--line);border-radius:6px;background:var(--input-bg);color:var(--ink);font:inherit;font-size:12px"><option value="">+ добавить зависимость…</option>${depOpts.map(x=>`<option value="${x.id}">${esc(title(x))}</option>`).join('')}</select>`:''}</div>`;
   const cmts=Array.isArray(r.v._comments)?r.v._comments:[];
   const icmts=Array.isArray(r.v._inlineComments)?r.v._inlineComments:[];const icmtHtml=icmts.length?`<div class="cv-box"><div class="cv-head"><span>💬 Комментарии к фрагментам (${icmts.length})</span></div><div class="cmt-list">${icmts.map((ic,ici)=>`<div class="cmt-item" id="icmt_${esc(ic.id)}"><small><span>«${esc((ic.quote||'').slice(0,50))}» · ${new Date(ic.ts||Date.now()).toLocaleString('ru-RU')}</span>${!locked?`<button type="button" class="mini-btn del" data-icmt-del="${r.id}|${ici}">×</button>`:''}</small><div>${esc(ic.text)}</div></div>`).join('')}</div></div>`:'';const cmtHtml=icmtHtml+`<div class="cv-box"><div class="cv-head"><span>💬 Заметки на полях (${cmts.length})</span><button class="sm sec" data-rec-pres="${r.id}" title="Показать заметку как слайды">📽 Слайды</button></div><div class="cmt-list">${cmts.map((c,ci)=>`<div class="cmt-item"><small><span>${new Date(c.ts).toLocaleString('ru-RU')}</span>${!locked?`<button type="button" class="mini-btn del" data-cmt-del="${r.id}|${ci}">×</button>`:''}</small><div>${esc(c.text)}</div></div>`).join('')}</div>${!locked?`<div class="file-row" style="margin-top:6px"><input id="cmt_inp" placeholder="Написать комментарий…"><button type="button" class="sm" id="cmt_add">Отпр.</button></div>`:''}</div>`;
   const pBack=(st.view=='page'&&st.page)?renderPageBacklinks(st.page):'';
   return subHtml+depHtml+renderChildViews(r)+renderBacklinks(r)+pBack+cmtHtml;
  })():'');
 el.scrollTop=prevScroll;
 if(effBodyMode=='blocks'&&ED)ED.hydrateBlockEditor();
 if(window.MEDIA_LIB)MEDIA_LIB.hydrateMediaNodes(APP_CFG);
}

function refreshComputedInPanel(){const r=C.DB.rec[st.open];if(!r||r.b<=0)return;$$('#panel [data-ro]').forEach(el=>{const p=C.pdef(r.b,el.dataset.ro);if(p)el.innerHTML=show(r,p)})}
let _openTogglesByPage={};
function _saveMainScrollAndToggles(){
 const mn=$('#main');if(!mn)return;
 const key=(st.view=='base')?('b_'+st.b):('p_'+st.page);
 const openIdx=[];
 mn.querySelectorAll('details.tg').forEach((d,i)=>{if(d.open)openIdx.push(i);});
 _openTogglesByPage[key]={scrollTop:mn.scrollTop,openIdx};
}
function _restoreMainScrollAndToggles(){
 const mn=$('#main');if(!mn)return;
 const key=(st.view=='base')?('b_'+st.b):('p_'+st.page);
 const snap=_openTogglesByPage[key];if(!snap)return;
 const dets=mn.querySelectorAll('details.tg');
 (snap.openIdx||[]).forEach(i=>{if(dets[i])dets[i].open=true;});
 requestAnimationFrame(()=>{mn.scrollTop=snap.scrollTop||0;});
}
function refreshMain(){
 if(window.LIFEOS_EXT_DASH){LIFEOS_EXT_DASH.NavHistory.push({view:st.view,page:st.page,b:st.b});if(st.view=='page'&&st.page)LIFEOS_EXT_DASH.trackRecentPage(st.page);}
 _saveMainScrollAndToggles();
 if(st.view=='page')renderPage();else renderBase();
 _restoreMainScrollAndToggles();
}
function renderMainOnly(keepPanel=true){
 refreshMain();
 if(!keepPanel)panel();else refreshComputedInPanel();
 save();
 if(window.MEDIA_LIB)MEDIA_LIB.hydrateMediaNodes(APP_CFG);
}
function all(keepPanel=false){
 side();
 renderMainOnly(keepPanel);
}
const SaveMgr={
 state:'saved',lastSaved:0,lastError:'',writing:false,pending:false,
 _savedRecMeta:new Map(),_savedDel:new Map(),_savedDirty:new Set(),_primed:false,
 prime(db){
  this._savedRecMeta.clear();this._savedDel.clear();this._savedDirty.clear();
  Object.entries(db.rec||{}).forEach(([id,r])=>{if(r)this._savedRecMeta.set(id,{e:r.e||0,rev:C.getRev?C.getRev(id):0,ref:r});});
  Object.entries(db.del||{}).forEach(([id,ts])=>this._savedDel.set(id,ts));
  Object.keys(db.dirty||{}).forEach(id=>this._savedDirty.add(id));
  this._primed=true;
 },
 setUI(s,err){
  this.state=s;if(err!=null)this.lastError=err;
  if(s=='saved'){this.lastSaved=Date.now();this.lastError='';}
  const el=$('#save_ind');if(!el)return;
  if(s=='saving'){el.className='save-ind saving';el.textContent='⏳ Сохраняется…';}
  else if(s=='error'){el.className='save-ind err';el.textContent='⚠️ Ошибка сохранения';el.title=this.lastError;}
  else if(Object.keys(C.DB.dirty||{}).length&&getCfg().url){el.className='save-ind';el.textContent='💾 Сохр. · ☁️ ждёт';}
  else{el.className='save-ind';el.textContent='💾 Сохранено';}
 },
 _computeDelta(){
  const putRecs=[],delRecIds=[],putDels=[],delTombIds=[],putDirty=[],delDirty=[];
  const nextRecMeta=new Map(),nextDel=new Map(),nextDirty=new Set();
  const rec=C.DB.rec||{},del=C.DB.del||{},dirty=C.DB.dirty||{};
  for(const id in rec){
   const r=rec[id];if(!r)continue;
   const rv=C.getRev?C.getRev(id):0,ev=r.e||0;
   const prev=this._savedRecMeta.get(id);
   if(!this._primed||!prev||prev.e!==ev||prev.rev!==rv||prev.ref!==r)putRecs.push(r);
   nextRecMeta.set(id,{e:ev,rev:rv,ref:r});
  }
  for(const id of this._savedRecMeta.keys()){if(!rec[id])delRecIds.push(id);}
  for(const id in del){
   const ts=del[id];
   if(!this._primed||this._savedDel.get(id)!==ts)putDels.push({id,ts});
   nextDel.set(id,ts);
  }
  for(const id of this._savedDel.keys()){if(!(id in del))delTombIds.push(id);}
  for(const id in dirty){
   if(!this._primed||!this._savedDirty.has(id))putDirty.push({id,v:1});
   nextDirty.add(id);
  }
  for(const id of this._savedDirty){if(!dirty[id])delDirty.push(id);}
  return{putRecs,delRecIds,putDels,delTombIds,putDirty,delDirty,nextRecMeta,nextDel,nextDirty};
 },
 async flush(){
  if(C.commitSnap)C.commitSnap();
  if(this.writing){this.pending=true;return;}
  this.writing=true;this.pending=false;
  this.setUI('saving');
  const dlt=this._computeDelta();
  const totalOps=dlt.putRecs.length+dlt.delRecIds.length+dlt.putDels.length+dlt.delTombIds.length+dlt.putDirty.length+dlt.delDirty.length;
  if(!totalOps&&this._primed){this.writing=false;this.setUI('saved');return;}
  let ok=false,lastErr='';
  for(let att=0;att<3;att++){
   try{await idbApplyDelta(dlt);ok=true;break;}
   catch(e){lastErr=String(e&&e.message||e);await new Promise(r=>setTimeout(r,200*(att+1)));}
  }
  this.writing=false;
  if(ok){
   this._savedRecMeta=dlt.nextRecMeta;
   this._savedDel=dlt.nextDel;
   this._savedDirty=dlt.nextDirty;
   this._primed=true;
   this.setUI('saved');
   if(_tabCh){
    try{
     const changedIds=dlt.putRecs.map(r=>r.id);
     const deletedIds=[...new Set([...dlt.delRecIds,...dlt.putDels.map(x=>x.id)])];
     if(changedIds.length+deletedIds.length>200)_tabCh.postMessage({type:'db_updated',fullReload:true,ts:Date.now()});
     else if(changedIds.length||deletedIds.length)_tabCh.postMessage({type:'db_updated',changedIds,deletedIds,ts:Date.now()});
    }catch(e){}
   }
  }else{
   this.setUI('error',lastErr);
   PRO.pushNotif({cat:'system',prio:'high',title:'Ошибка сохранения в IndexedDB',body:lastErr,dedupKey:'save_err:'+todayISO()});
   toast('⚠️ Ошибка сохранения: '+lastErr,'err');
  }
  if(this.pending)return this.flush();
 }
};
const _tabCh=(typeof BroadcastChannel!='undefined')?new BroadcastChannel('lifeos_v64_tabs'):null;
if(_tabCh){
 _tabCh.onmessage=async e=>{
  const msg=e.data;if(!msg||msg.type!='db_updated')return;
  if(SaveMgr.writing||SaveMgr.pending||SaveMgr.state=='saving'||save.t)return;
  try{
   if(msg.fullReload){
    const loaded=await idbLoadAllV4();
    if(SaveMgr.writing||SaveMgr.pending||SaveMgr.state=='saving'||save.t)return;
    C.DB.rec=loaded.rec;C.DB.del=loaded.del;C.DB.dirty=loaded.dirty;
    if(C.clearRevs)C.clearRevs();
    SaveMgr.prime(C.DB);C.inval();applyMeta();side();refreshMain();
    return;
   }
   const cIds=Array.isArray(msg.changedIds)?msg.changedIds:[],dIds=Array.isArray(msg.deletedIds)?msg.deletedIds:[];
   if(!cIds.length&&!dIds.length)return;
   const patch=await idbReadSubsetV4(cIds,dIds);
   if(SaveMgr.writing||SaveMgr.pending||SaveMgr.state=='saving'||save.t)return;
   let any=false,metaChanged=false;
   patch.recs.forEach(r=>{
    if(!r||C.DB.dirty[r.id])return;
    const loc=C.DB.rec[r.id];
    if(!loc||(r.e||0)>=(loc.e||0)){C.DB.rec[r.id]=r;delete C.DB.del[r.id];if(C.touchRev)C.touchRev(r.id);any=true;if(r.b<0)metaChanged=true;}
   });
   dIds.forEach(id=>{
    if(C.DB.dirty[id])return;
    const ts=patch.tombMap[id];
    if(C.DB.rec[id]&&(!ts||ts>=(C.DB.rec[id].e||0))){if(C.DB.rec[id].b<0)metaChanged=true;delete C.DB.rec[id];any=true;}
    if(ts)C.DB.del[id]=ts;
   });
   if(any){SaveMgr.prime(C.DB);C.inval();if(metaChanged)applyMeta();side();refreshMain();}
  }catch(err){}
 };
}
function save(){
 SaveMgr.setUI('saving');
 clearTimeout(save.t);
 save.t=setTimeout(async()=>{save.t=null;await SaveMgr.flush();clearTimeout(save.s);save.s=setTimeout(()=>syncNow(true,false),550);},120);
}
function persistLocal(){return SaveMgr.flush();}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')SaveMgr.flush();});
addEventListener('pagehide',()=>{SaveMgr.flush();});
addEventListener('beforeunload',e=>{if(SaveMgr.writing||SaveMgr.pending||SaveMgr.state=='saving'){SaveMgr.flush();e.preventDefault();e.returnValue='';}});

function setDate(r,name){
 const escN=name.replace(/"/g,'\\"');
 const sEl=document.querySelector(`[data-dp="${escN}"][data-k="s"]`),eEl=document.querySelector(`[data-dp="${escN}"][data-k="e"]`),tEl=document.querySelector(`[data-dp="${escN}"][data-k="t"]`);
 let s=sEl?sEl.value:'';if(s&&tEl&&tEl.value)s+='T'+tEl.value;
 C.setv(r,name,s?{s,e:(eEl&&eEl.value)||null}:null);
}


function applyLiveTemplate(rec,tpl,opts){
 opts=opts||{};
 if(!rec||!tpl)return{applied:0,children:0};
 const parsed=parseTplSpec(rec.b,tpl);
 const vals=(parsed&&parsed.vals)||{};
 let applied=0;
 for(const[k,v]of Object.entries(vals)){
  if(C.pdef(rec.b,k)){C.setv(rec,k,v,{noSnap:true});applied++;}
 }
 const bodyTxt=(parsed&&parsed.body)||tpl.body||'';
 if(bodyTxt&&!rec.v._body){
  C.setv(rec,'_body',bodyTxt,{noSnap:true});applied++;
 }
 let children=0;
 if(Array.isArray(tpl.subtasks)&&tpl.subtasks.length){
  const tp=C.props(rec.b).find(p=>p.type=='title');
  const relP=C.props(rec.b).find(p=>p.type=='relation'&&p.target==rec.b);
  tpl.subtasks.forEach(stItem=>{
   const sv={_parent:rec.id};
   if(tp)sv[tp.name]=typeof stItem=='string'?stItem:(stItem.title||'Подзадача');
   if(relP)sv[relP.name]=[rec.id];
   C.create(rec.b,sv,{noSnap:true,silent:true});
   children++;
  });
 }
 if(opts.save!==false)save();
 return{applied,children};
}
function inferFormulaType(src){
 const s=String(src||'').trim();
 if(!s)return'empty';
 if(/^(?:ifs|if)\s*\(/.test(s)){
  const m=/"([^"\\]{1,24})"\s*\)/.exec(s);
  if(m&&/[✅🟢🟡🟠🔴⚠❌]/.test(m[1]))return'badge';
 }
 if(/\b(?:format|formatDate|join|upper|lower|trim|padStart|replace|replaceAll)\s*\(/.test(s)||/\+\s*"|"[^"]*"\s*\+/.test(s))return'text';
 if(/\b(?:dateAdd|parseDate|dateStart|dateEnd|now|today)\s*\(/.test(s))return'date';
 if(/\b(?:round|floor|ceil|abs|min|max|sum|length|dateBetween)\s*\(/.test(s)||/[+\-*/%^]\s*\d/.test(s))return'number';
 if(/\b(?:empty|and|or|not|contains|test)\s*\(/.test(s)||/(?:==|!=|<=|>=)/.test(s))return'boolean';
 return'mixed';
}

function parseTplSpec(n,t){
 if(!t)return{vals:{},body:''};
 if(t.vals||t.body!=null)return{vals:clone(t.vals||{}),body:t.body||''};
 const vals={};if(!t.spec)return{vals,body:''};
 const m=/Предзаполнить:\s*(.*?)(?:\.\s*Тело|\.\s*Назначить|$)/.exec(t.spec);
 if(m)m[1].split(' · ').forEach(x=>{const i=x.indexOf('=');if(i<1)return;const k=x.slice(0,i).trim(),v=x.slice(i+1).trim(),d=C.pdef(n,k);if(!d||['formula','rollup','button','relation'].includes(d.type))return;vals[k]=d.type=='date'?resolveVal({},v,d):d.type=='number'?+v:d.type=='checkbox'?!/нет|0|off|выключ/i.test(v):v});
 let body='';const bm=/Тело страницы:\s*(.*?)(?:\.\s*Назначить|$)/.exec(t.spec);
 if(bm&&!/Пустое тело/i.test(bm[1]))body=bm[1].replace(/\s*·\s*/g,'\n');
 return{vals,body};
}
function tplVals(n){
 const b=C.base(n);if(!b)return{vals:{},body:''};
 const T=b.templates||[],t=T.find(x=>x.isDefault===true)||T.find(x=>x.isDefault!==false&&/default/i.test(x.name))||T[0];
 return parseTplSpec(n,t);
}
function resolveVal(srcRec,tok,targetProp){
 if(tok==='$TODAY'||/^(Today|TODAY|текущая дата|сейчас)$/i.test(tok))return{s:todayISO(),e:null};
 if(tok==='$NOW'||/текущая дата и время/.test(tok))return{s:nowISO(),e:null};
 if(tok==='$SELF')return srcRec&&srcRec.id?[srcRec.id]:[];
 if(tok==='$TITLE')return title(srcRec);
 if(typeof tok=='string'&&tok.startsWith('$REL:')){const rn=tok.slice(5);return srcRec&&Array.isArray(srcRec.v[rn])?[...srcRec.v[rn]]:[]}
 if(typeof tok=='string'&&tok.startsWith('$PROP:')){
  const pn=tok.slice(6),v=srcRec?C.get(srcRec,pn):null;
  if(targetProp&&targetProp.type=='date'){if(v instanceof Date)return{s:v.getFullYear()+'-'+pad(v.getMonth()+1)+'-'+pad(v.getDate()),e:null};return null}
  return v==null?'':v;
 }
 if(targetProp&&targetProp.type=='date'&&typeof tok=='string'){if(/^(TODAY|Today)$/.test(tok))return{s:todayISO(),e:null};return{s:tok,e:null}}
 if(targetProp&&targetProp.type=='checkbox')return tok===true||tok==='true'||tok==='1';
 if(targetProp&&targetProp.type=='number')return tok===''||tok==null?null:+tok;
 return tok;
}

// Wire automation hooks!
C.HOOKS.onCreate=(r)=>M.runAutomations('on_create',r,null,null,HELPER);
C.HOOKS.onChange=(r,prop,nv)=>M.runAutomations('on_change',r,prop,nv,HELPER);

function runBtn(r,p){
 if(!r||!p)return;const sp=p.spec;if(!sp){toast('Настрой действие этой кнопки в ⚙️ Свойства','err');return}
 let made=null;
 if(sp.create&&sp.create.b){const n=+sp.create.b,vals={};for(const[k,v] of Object.entries(sp.create.vals||{})){const d=C.pdef(n,k);if(d)vals[k]=resolveVal(r,v,d)}made=C.create(n,vals)}
 if(sp.editSelf){for(const[k,v] of Object.entries(sp.editSelf)){const d=C.pdef(r.b,k);if(d)C.setv(r,k,resolveVal(r,v,d))}}
 if(made&&sp.openNew){st.open=made.id;toast('Создана запись в №'+made.b,'ok')}
 else if(made)toast('Создано в №'+made.b+' и обновлено','ok');
 else toast('Обновлено: '+p.name,'ok');
 all();
}

function createWithVals(bnum,extraVals={},openIt=true){
 if(C.base(bnum)&&C.base(bnum).locked){toast('🔒 База №'+bnum+' заблокирована — сними замок','err');return null}
 const tp=tplVals(bnum),vals={...tp.vals};
 for(const[k,v] of Object.entries(extraVals||{})){const d=C.pdef(bnum,k);if(d)vals[k]=Array.isArray(v)?v:resolveVal({},v,d)}
 const r=C.create(bnum,vals);if(tp.body)C.setv(r,'_body',tp.body,{noSnap:true,silent:true});
 if(openIt)st.open=r.id;return r;
}

function runPageBtn(b){
 if(b.special=='create_day'){
  const iso=todayISO();
  const had3=C.list(3).filter(r=>recDateKey(r)==iso).length;
  const{r3}=ensureTodayRecords();
  st.open=r3.id;
  toast(had3?'Сегодняшний день уже создан (дубли сведены)':'Создан день '+iso+' (Тонус + Ибадат)','ok');
  all();return;
 }
 if(b.special=='reschedule_overdue'){
  const iso=todayISO();let cnt=0;
  C.list(1).filter(r=>matchFilter(r,'overdue_tasks')).forEach(r=>{C.setv(r,'Дата',{s:iso,e:null},{noSnap:true});C.setv(r,'Переносилась',true,{noSnap:true});cnt++});
  toast(cnt?`Перенесено на сегодня: ${cnt} (дедлайны не тронуты)`:'Просроченных задач нет','ok');all();return;
 }
 createWithVals(b.b,b.vals||{},true);toast('Создана запись в №'+b.b,'ok');all();
}

// === GOOGLE DRIVE FILE UPLOAD ===
let pendingUpload=null;
async function uploadFileToDrive(file){
 const isImg=(file.type||'').startsWith('image/');
 const alb=isImg?'Other':'Documents';
 if(window.MEDIA_LIB){
  const cid=(APP_CFG&&APP_CFG.oauthClientId)||'';
  if(cid&&MEDIA_LIB.registerClientId)MEDIA_LIB.registerClientId(cid);
  if(MEDIA_LIB.ensureFreshToken)await MEDIA_LIB.ensureFreshToken(APP_CFG);
  if(MEDIA_LIB.isTokenValid()){
   try{
    const resArr=await MEDIA_LIB.uploadFiles([file],alb,V6API);
    const it=resArr&&resArr[0];
    if(it&&it.mediaId){
     const uri='media://'+it.mediaId;
     toast('✅ Сохранено в единую Медиатеку (Google Drive)','ok');
     return{ok:true,url:uri,viewUrl:uri,name:file.name,isImage:isImg,mediaId:it.mediaId};
    }
   }catch(err){console.warn('MEDIA_LIB upload fallback:',err);}
  }
 }
 const cfg=getCfg();
 if(!cfg.url||!cfg.token){
  if(isImg){
   toast('Сжимаю картинку локально…');
   const dataUrl=await M.compressImageToDataUrl(file);
   toast('✅ Картинка вставлена локально (подключи Google Drive для единого контура)','ok');
   return{ok:true,url:dataUrl,viewUrl:dataUrl,name:file.name,isImage:true};
  }
  toast('Для PDF/документов подключи ☁️ Синхр. (Code-v6.4.js)','err');return null;
 }
 if(file.size>9*1024*1024){toast('Файл больше 9 МБ — загрузи вручную на Google Диск и вставь ссылку','err');return null}
 const okUp=await PRO.UIDialog.confirm('Загрузить файл «'+file.name+'» ('+Math.max(1,Math.round(file.size/1024))+' КБ) в твою приватную папку «Life OS · Файлы» на Google Диске?\nДоступ к файлу по умолчанию приватный (только для тебя).',{title:'🛡 Загрузка файла на Google Диск',okText:'Загрузить'});
 if(!okUp)return null;
 toast('Загрузка «'+file.name+'» на Google Диск…');
 const b64=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]||'');fr.onerror=no;fr.readAsDataURL(file)});
 const res=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:cfg.token,action:'upload',name:file.name,mime:file.type||'application/octet-stream',base64:b64})});
 const txt=await res.text();let j;try{j=JSON.parse(txt)}catch(e){
  if(isImg){const du=await M.compressImageToDataUrl(file);toast('Google Диск не настроен — вставлено локально','ok');return{ok:true,url:du,viewUrl:du,name:file.name,isImage:true}}
  throw Error('Ответ не JSON — обнови Code.gs до v5 и сделай Новое развертывание');
 }
 if(!j.ok)throw Error(j.error||'Ошибка загрузки (обнови Code.gs до v5)');
 toast('✅ Загружено в «Life OS · Файлы»','ok');
 return j;
}

async function runServerDailyNow(){
 const cfg=getCfg();if(!cfg.url||!cfg.token){toast('Сначала подключи ☁️ Синхр.','err');return}
 toast('Запуск серверных автоматизаций…');
 try{
  const res=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:cfg.token,action:'run_daily'})});
  const j=JSON.parse(await res.text());
  if(!j.ok)throw Error(j.error||'Ошибка (проверь Code-v4.js)');
  const s=j.summary||{};
  toast(`⚡ Готово: день=${s.dayCreated?'+':'—'}, рутин=${s.routinesSpawned||0}, ухода=${s.careSpawned||0}, платежей=${s.paymentsSpawned||0}`,'ok');
  await syncNow(true,false);
 }catch(err){toast('⚠ '+err.message,'err')}
}

// === INLINE TABLE CELL EDITING (double-click) ===
document.addEventListener('dblclick',e=>{
 const td=e.target.closest('td[data-cell]');if(!td||td.querySelector('.icell-ed'))return;
 const _rid0=td.dataset.cell.split('|')[0],_r0=C.DB.rec[_rid0];if(_r0&&C.base(_r0.b)&&C.base(_r0.b).locked){toast('🔒 База заблокирована','err');return}
 e.stopPropagation();
 const[rid,pname]=td.dataset.cell.split('|'),r=C.DB.rec[rid];if(!r)return;
 const p=C.pdef(r.b,pname);if(!p||!isInlineEditable(p))return;
 const cur=r.v[pname];
 let inp;
 if(p.type=='select'||p.type=='status'){
  const opts=p.type=='status'?Object.values((p.opts&&p.opts.status)||{}).flat().map(x=>x[0]):(p.opts||[]).map(x=>x.name);
  inp=document.createElement('select');inp.className='icell-ed';
  if(p.type=='select'){const eo=document.createElement('option');eo.value='';inp.appendChild(eo)}
  opts.forEach(o=>{const op=document.createElement('option');op.value=o;op.textContent=o;if(o==C.get(r,pname))op.selected=true;inp.appendChild(op)});
 }else if(p.type=='date'){
  inp=document.createElement('input');inp.type='date';inp.className='icell-ed';inp.value=(cur&&cur.s||'').slice(0,10);
 }else if(p.type=='number'){
  inp=document.createElement('input');inp.type='number';inp.step='any';inp.className='icell-ed';inp.value=cur??'';
 }else{
  inp=document.createElement('input');inp.type='text';inp.className='icell-ed';inp.value=cur||'';
 }
 td.innerHTML='';td.appendChild(inp);inp.focus();
 const commit=()=>{
  const val=p.type=='date'?(inp.value?{s:inp.value,e:(cur&&cur.e)||null}:null):inp.value;
  C.setv(r,pname,val);renderMainOnly(st.open!==r.id);
 };
 inp.addEventListener('blur',commit);
 inp.addEventListener('keydown',ev=>{if(ev.key=='Enter'){ev.preventDefault();inp.blur()}else if(ev.key=='Escape'){refreshMain()}});
 inp.addEventListener('click',ev=>ev.stopPropagation());
});

// === DRAG & DROP (Kanban Board + Calendar + Card Reorder) ===
document.addEventListener('dragstart',e=>{
 const c=e.target.closest('[data-drag-card]');
 if(c){
  const[id,prop]=c.dataset.dragCard.split('|');
  st.dragRec={kind:'board',id,prop};
  c.classList.add('dragging');
  try{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';}catch(err){}
  return;
 }
 const ce=e.target.closest('[data-drag-cal]');
 if(ce){
  const[id,prop]=ce.dataset.dragCal.split('|');
  st.dragRec={kind:'cal',id,prop};
  ce.classList.add('dragging');
  try{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';}catch(err){}
  return;
 }
});
document.addEventListener('dragend',()=>{
 $$('.dragging,.drag-over').forEach(el=>el.classList.remove('dragging','drag-over'));
 st.dragRec=null;
});
document.addEventListener('dragover',e=>{
 if(!st.dragRec)return;
 if(st.dragRec.kind=='board'){
  const col=e.target.closest('[data-bcol]');
  if(col){
   e.preventDefault();
   try{e.dataTransfer.dropEffect='move';}catch(err){}
   $$('.drag-over').forEach(el=>{if(el!==col)el.classList.remove('drag-over');});
   col.classList.add('drag-over');
  }
 }else if(st.dragRec.kind=='cal'){
  const cell=e.target.closest('[data-cday],[data-chour]');
  if(cell){
   e.preventDefault();
   try{e.dataTransfer.dropEffect='move';}catch(err){}
   $$('.drag-over').forEach(el=>{if(el!==cell)el.classList.remove('drag-over');});
   cell.classList.add('drag-over');
  }
 }
});
document.addEventListener('dragleave',e=>{
 const col=e.target.closest('.drag-over');
 if(col&&!col.contains(e.relatedTarget))col.classList.remove('drag-over');
});
document.addEventListener('drop',e=>{
 if(!st.dragRec)return;
 $$('.dragging,.drag-over').forEach(el=>el.classList.remove('dragging','drag-over'));
 if(st.dragRec.kind=='board'){
  const col=e.target.closest('[data-bcol]');if(!col)return;e.preventDefault();
  const[prop,val]=col.dataset.bcol.split('|'),r=C.DB.rec[st.dragRec.id];
  if(!r||prop!=st.dragRec.prop){st.dragRec=null;return;}
  const targetCard=e.target.closest('[data-drag-card]');
  const targetId=targetCard?targetCard.dataset.dragCard.split('|')[0]:null;
  const newVal=(val=='Без группы'||val=='(пусто)')?'':val;
  if(r.v[prop]!==newVal)C.setv(r,prop,newVal,{noSnap:true});
  // Reorder timestamp c so the card lands right where dropped inside the column
  const colCards=Array.from(col.querySelectorAll('[data-drag-card]')).map(el=>el.dataset.dragCard.split('|')[0]).filter(id=>id!==r.id);
  const nowTs=Date.now();
  if(targetId&&targetId!==r.id&&C.DB.rec[targetId]){
   const tRec=C.DB.rec[targetId];
   const rect=targetCard.getBoundingClientRect();
   const after=(e.clientY-rect.top)>(rect.height/2);
   r.c=after?(tRec.c-1):(tRec.c+1);
  }else if(colCards.length){
   const lastRec=C.DB.rec[colCards[colCards.length-1]];
   r.c=lastRec?(lastRec.c-1):nowTs;
  }
  r.e=nowTs;C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);C.inval(r.b);
  toast('Перемещено в «'+val+'»','ok');
  st.dragRec=null;renderMainOnly(true);
 }else if(st.dragRec.kind=='cal'){
  const hr=e.target.closest('[data-chour]');
  const cell=hr||e.target.closest('[data-cday]');
  if(!cell)return;e.preventDefault();
  const r=C.DB.rec[st.dragRec.id];if(!r){st.dragRec=null;return;}
  const dp=st.dragRec.prop;
  if(hr){
   const hISO=hr.dataset.chour;
   C.setv(r,dp,{s:hISO,e:null});
   if(C.pdef(r.b,'Блок (время)'))C.setv(r,'Блок (время)',{s:hISO,e:null},{noSnap:true});
   toast('⏱ Перенесено на '+hISO.slice(11,16),'ok');
  }else{
   const newDay=cell.dataset.cday;
   const old=r.v[dp],timePart=(old&&old.s&&old.s.length>10)?old.s.slice(10):'';
   let newEnd=null;
   if(old&&old.s&&old.e){
    const d1=new Date(old.s.slice(0,10)),d2=new Date(old.e.slice(0,10)),diff=Math.round((d2-d1)/864e5);
    const ne=new Date(newDay);ne.setDate(ne.getDate()+diff);newEnd=ne.toISOString().slice(0,10);
   }
   C.setv(r,dp,{s:newDay+timePart,e:newEnd});
   toast('Перенесено на '+newDay,'ok');
  }
  st.dragRec=null;renderMainOnly(true);
 }
});
// === SLASH '/' & '@' MENTION MENU IN RICH BODY ===
const SLASH_CMDS=[
  ['## Заголовок','## Заголовок\n'],['### Подзаголовок','### Подзаголовок\n'],['☑️ Чек-лист','- [ ] Задача\n'],
  ['• Маркированный список','- Пункт\n'],['▸ Сворачиваемый блок','> [!toggle] Заголовок\n  Текст внутри\n'],
  ['💡 Callout-подсказка','> [!callout] Важная мысль\n'],['❝ Цитата','> Цитата\n'],['— Разделитель','\n---\n'],
  ['📊 Простая таблица','| Колонка 1 | Колонка 2 |\n| --- | --- |\n| Значение 1 | Значение 2 |\n'],
  ['📑 Авто-оглавление (TOC)','[TOC]\n'],
  ['💻 Блок кода','```js\n// код\n```\n'],
  ['∑ Формула LaTeX','$$E = mc^2$$\n'],
  ['📐 Диаграмма Mermaid','```mermaid\ngraph TD\nA[Идея] --> B[План]\nB --> C[Результат]\n```\n'],
  ['🎧 Аудиоплеер','[!audio](https://...)\n'],
  ['🎬 Видеоплеер','[!video](https://...)\n'],
  ['📄 PDF-просмотр','[!pdf](https://...)\n'],
  ['📄 Новая подстраница (/page)','__CREATE_SUBPAGE__']
];
function updateBodyPopover(ta){
 const wrap=$('#rb_pop_wrap');if(!wrap||!ta)return;
 const pos=ta.selectionStart,before=ta.value.slice(0,pos);
 const mAt=/@([^\s@]{0,20})$/.exec(before);
 const mSl=/(?:^|\n)\/([^\s/]{0,16})$/.exec(before);
 if(mAt){
  const q=mAt[1].toLowerCase();
  const items=userRecords().filter(r=>PRO.ACCESS.canAccessRecord(r,APP_CFG,st)&&(!q||title(r).toLowerCase().includes(q))).slice(0,10);
  if(!items.length){wrap.innerHTML='';return}
  wrap.innerHTML=`<div class="rb-pop">${items.map(r=>`<div class="rb-pop-it" data-rb-len="${mAt[0].length}" data-rb-val="@[${esc(title(r))}](rec:${r.id}) "><span>${esc(title(r))}</span><small class="cnt">№${r.b}</small></div>`).join('')}</div>`;
 }else if(mSl){
  const q=mSl[1].toLowerCase();
  const items=SLASH_CMDS.filter(([l])=>!q||l.toLowerCase().includes(q));
  if(!items.length){wrap.innerHTML='';return}
  wrap.innerHTML=`<div class="rb-pop">${items.map(([l,ins])=>`<div class="rb-pop-it" data-rb-len="${mSl[1].length+1}" data-rb-val="${esc(ins)}"><span>${esc(l)}</span><small class="cnt">блок</small></div>`).join('')}</div>`;
 }else wrap.innerHTML='';
}

// === SAFE PROPERTY & OPTION RENAME MIGRATIONS ===
function migrateSelectOptionNames(bnum,propName,propType,renames){
 if(!renames.length)return 0;
 let cnt=0;
 const map=Object.fromEntries(renames);
 C.list(bnum).forEach(r=>{
  const cur=r.v[propName];
  if(propType=='multi_select'&&Array.isArray(cur)){
   let ch=false;const nw=cur.map(x=>{if(x in map){ch=true;return map[x]}return x});
   if(ch){r.v[propName]=[...new Set(nw)];r.e=Date.now();C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);cnt++}
  }else if(typeof cur=='string'&&cur in map){
   r.v[propName]=map[cur];r.e=Date.now();C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);cnt++;
  }
 });
 return cnt;
}

function renamePropertyEverywhere(bnum,oldName,newName){
 const b=window.SCHEMA[String(bnum)];if(!b||oldName==newName)return{recs:0,formulas:0};
 const touched=new Set([String(bnum)]);let recCnt=0,fCnt=0;
 const p=b.props.find(x=>x.name==oldName);if(!p)return{recs:0,formulas:0};
 p.name=newName;
 C.list(bnum).forEach(r=>{if(oldName in (r.v||{})){r.v[newName]=r.v[oldName];delete r.v[oldName];r.e=Date.now();C.DB.dirty[r.id]=1;if(C.touchRev)C.touchRev(r.id);recCnt++}});
 if(p.type=='relation'&&p.target){const tb=window.SCHEMA[String(p.target)];if(tb)tb.props.forEach(tp=>{if(tp.type=='relation'&&Number(tp.target)==Number(bnum)&&tp.rev==oldName){tp.rev=newName;touched.add(String(p.target))}})}
 b.props.forEach(pr=>{if(pr.type=='rollup'&&pr.roll&&pr.roll.rel==oldName)pr.roll.rel=newName});
 Object.values(window.SCHEMA).forEach(ob=>{ob.props.forEach(pr=>{if(pr.type=='rollup'&&pr.roll&&Number(pr.roll.tbase)==Number(bnum)&&pr.roll.tprop==oldName){pr.roll.tprop=newName;touched.add(String(ob.num))}})});
 const oldQ='prop("'+oldName+'")',newQ='prop("'+newName+'")';
 Object.values(window.SCHEMA).forEach(ob=>{
  const relsToThis=ob.props.some(x=>x.type=='relation'&&Number(x.target)==Number(bnum));
  ob.props.forEach(pr=>{if(pr.type=='formula'&&pr.src){let s=pr.src;if(Number(ob.num)==Number(bnum))s=s.split(oldQ).join(newQ);if(relsToThis)s=s.split('current.'+oldQ).join('current.'+newQ);if(s!=pr.src){pr.src=s;fCnt++;touched.add(String(ob.num))}}});
 });
 Object.values(window.SCHEMA).forEach(ob=>{ob.props.forEach(pr=>{if(pr.type=='button'&&pr.spec){let ch=false;if(pr.spec.create&&Number(pr.spec.create.b)==Number(bnum)&&pr.spec.create.vals&&oldName in pr.spec.create.vals){pr.spec.create.vals[newName]=pr.spec.create.vals[oldName];delete pr.spec.create.vals[oldName];ch=true}if(Number(ob.num)==Number(bnum)&&pr.spec.editSelf&&oldName in pr.spec.editSelf){pr.spec.editSelf[newName]=pr.spec.editSelf[oldName];delete pr.spec.editSelf[oldName];ch=true}if(pr.spec.create&&pr.spec.create.vals)Object.keys(pr.spec.create.vals).forEach(k=>{const val=pr.spec.create.vals[k];if(Number(ob.num)==Number(bnum)&&(val==='$PROP:'+oldName||val==='$REL:'+oldName)){pr.spec.create.vals[k]=val.slice(0,val.indexOf(':')+1)+newName;ch=true}});if(ch)touched.add(String(ob.num))}})});
 const touchedPages=new Set();
 function walkBlk(blk,pid){if(!blk)return;if(blk.type=='views')(blk.tabs||[]).forEach(tab=>{if(Number(tab.b)==Number(bnum)){if(tab.cols){const i=tab.cols.indexOf(oldName);if(i>=0){tab.cols[i]=newName;touchedPages.add(pid)}}if(tab.group==oldName){tab.group=newName;touchedPages.add(pid)}if(tab.dateProp==oldName){tab.dateProp=newName;touchedPages.add(pid)}if(tab.endProp==oldName){tab.endProp=newName;touchedPages.add(pid)}if(tab.customFilter)tab.customFilter.forEach(ru=>{if(ru.prop==oldName){ru.prop=newName;touchedPages.add(pid)}})}});else if(blk.type=='row')(blk.cols||[]).forEach(c=>walkBlk(c,pid));else if(blk.type=='toggle')(blk.blocks||[]).forEach(c=>walkBlk(c,pid))}
 window.PAGES.forEach(pg=>{(pg.btns||[]).forEach(btn=>{if(Number(btn.b)==Number(bnum)&&btn.vals&&oldName in btn.vals){btn.vals[newName]=btn.vals[oldName];delete btn.vals[oldName];touchedPages.add(pg.id)}});(pg.blocks||[]).forEach(blk=>walkBlk(blk,pg.id))});
 const touchedCV=new Set();
 Object.entries(window.CHILD_VIEWS).forEach(([pk,list])=>{list.forEach(cv=>{if(Number(cv.b)==Number(bnum)){if(cv.rel==oldName){cv.rel=newName;touchedCV.add(pk)}if(cv.cols){const i=cv.cols.indexOf(oldName);if(i>=0){cv.cols[i]=newName;touchedCV.add(pk)}}}})});
 touched.forEach(bn=>saveBaseMeta(bn));touchedPages.forEach(pid=>savePageMeta(pid));touchedCV.forEach(pk=>saveCVMeta(pk));
 return{recs:recCnt,formulas:fCnt};
}

function emojiBar(targetInputId){return PRO.renderEmojiStudioHTML(targetInputId);}

// === MODAL 1: DATABASE CONSTRUCTOR ===
let dbEd={num:null,tab:'props',propIdx:null,propDraft:null};
function openBaseBuilder(bnum,tab='props'){if(!window.SCHEMA[String(bnum)])return;dbEd={num:+bnum,tab,propIdx:null,propDraft:null};renderBaseBuilder();$('#bmodal').className='modal on'}

function renderBaseBuilder(){
 const b=window.SCHEMA[String(dbEd.num)];if(!b){$('#bmodal').className='modal';return}
 const isCustom=dbEd.num>=68||!BASE_SCHEMA[String(dbEd.num)],isMod=!!C.DB.rec['__meta_base_'+dbEd.num];
 let body='';
 if(dbEd.tab=='props'){
  if(dbEd.propDraft)body=renderPropDraftEditor(b,dbEd.propDraft,dbEd.propIdx===-1);
  else body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap"><span class="cnt">Свойств: ${b.props.length}.</span><button class="sm" id="bb_add_prop">+ Добавить свойство</button></div>`
   +b.props.map((p,i)=>`<div class="prop-row"><div class="mini-acts" style="justify-content:flex-start"><button type="button" class="mini-btn" data-bb-pmove="${i}|-1" ${i==0?'disabled':''}>↑</button><button type="button" class="mini-btn" data-bb-pmove="${i}|1" ${i==b.props.length-1?'disabled':''}>↓</button></div><span class="pname" title="${esc(p.name)}">${esc(p.name)}</span><span class="ptype">${esc(p.type)}</span><select data-bb-pvis="${i}">${VIS_OPTS.map(([k,l])=>`<option value="${k}" ${p.vis==k?'selected':''}>${l}</option>`).join('')}</select><div class="mini-acts"><button type="button" class="mini-btn" data-bb-pedit="${i}">✏️</button>${p.type!='title'?`<button type="button" class="mini-btn del" data-bb-pdel="${i}">🗑</button>`:''}</div></div>`).join('');
 }else if(dbEd.tab=='layout'){
  const secs=b.recLayout||[],visProps=b.props.filter(p=>p.vis!='Hide');
  body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap"><span class="cnt">Разложи свойства карточки по секциям (как Customize Layout в Notion). Пусто = стандартный вид.</span><button class="sm" id="rl_add">+ Добавить секцию</button></div>`
   +(secs.length?secs.map((sec,si)=>`<div class="tab-ed">
    <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap">
     <input data-rl-tit="${si}" value="${esc(sec.title||'')}" placeholder="Название секции" style="flex:1;padding:4px 7px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink);font:inherit">
     <label class="mc"><input type="checkbox" class="icb" data-rl-col="${si}" ${sec.collapsed?'checked':''}>Свёрнута</label>
     <button type="button" class="mini-btn" data-rl-mv="${si}|-1" ${si==0?'disabled':''}>↑</button>
     <button type="button" class="mini-btn" data-rl-mv="${si}|1" ${si==secs.length-1?'disabled':''}>↓</button>
     <button type="button" class="mini-btn del" data-rl-del="${si}">🗑</button>
    </div>
    <div class="col-pick">${visProps.map(p=>`<label><input type="checkbox" class="icb" data-rl-prop="${si}|${esc(p.name)}" ${(sec.props||[]).includes(p.name)?'checked':''}>${esc(p.name)}</label>`).join('')}</div>
   </div>`).join(''):'<div class="empty-box">Секции ещё не заданы — карточка открывается в стандартной раскладке. Нажми «+ Добавить секцию», чтобы сгруппировать поля.</div>');
 }else if(dbEd.tab=='meta'){
  const curContIdx=CONT.findIndex(([,arr])=>arr.includes(dbEd.num)),tpls=b.templates||[];
  body=`<div class="bsec"><h4>Оформление и описание базы</h4><div class="grid2"><div class="f"><label>Смайлик / Иконка</label><input id="bb_icon" value="${esc(b.icon||'')}">${emojiBar('bb_icon')}</div><div class="f"><label>Название базы</label><input id="bb_name" value="${esc(b.name||'')}"></div></div>
  <div class="f"><label>Описание / Инструкция</label><textarea id="bb_desc">${esc(b.desc||'')}</textarea></div>
  <div class="f"><label>Контур</label><select id="bb_cont">${CONT.map(([cn],i)=>`<option value="${i}" ${i==curContIdx?'selected':''}>${esc(cn)}</option>`).join('')}</select></div>
  <button class="sm" id="bb_save_meta">💾 Сохранить параметры базы</button></div>
  <div class="bsec"><h4><span>Шаблоны записей (${tpls.length})</span><button class="sm" id="bb_add_tpl">+ Шаблон</button></h4>
  ${tpls.map((t,i)=>`<div class="tab-ed"><div class="grid2"><div class="f"><label>Название</label><input data-tpl-k="${i}|name" value="${esc(t.name||'')}"></div><div class="f"><label>По умолчанию</label><label class="mc"><input type="checkbox" class="icb" data-tpl-def="${i}" ${(t.isDefault===true||(t.isDefault!==false&&/default/i.test(t.name)))?'checked':''}> При нажатии «+»</label></div></div><div class="f"><label>Тело по умолчанию</label><textarea data-tpl-k="${i}|body">${esc(t.body!=null?t.body:parseTplSpec(b.num,t).body||'')}</textarea></div><div style="display:flex;gap:6px"><button class="sm sec" data-tpl-save="${i}">💾 Сохранить</button><button class="sm danger" data-tpl-del="${i}">Удалить</button></div></div>`).join('')||'<div class="hint">Шаблонов пока нет.</div>'}</div>
  <div class="bsec"><h4>Управление</h4><div style="display:flex;gap:8px;flex-wrap:wrap">${!isCustom&&isMod?`<button class="sm sec" id="bb_reset">↺ Сбросить базу №${b.num}</button>`:''}${isCustom?`<button class="sm danger" id="bb_del_base">🗑 Удалить базу №${b.num}</button>`:'<span class="hint">Встроенные базы №1–67 можно полностью перенастраивать.</span>'}</div></div>`;
 }else if(dbEd.tab=='cv'){
  const cvs=window.CHILD_VIEWS[String(dbEd.num)]||[];
  body=`<div style="margin-bottom:10px"><button class="sm" id="bb_add_cv">+ Добавить вложенный вид</button></div>`
  +cvs.map((cv,i)=>{const tb=window.SCHEMA[String(cv.b)],rels=tb?tb.props.filter(x=>x.type=='relation'&&Number(x.target)==dbEd.num):[],tcols=tb?tb.props.filter(x=>x.type!='button'):[];
   return`<div class="tab-ed"><div class="grid3"><div class="f"><label>Заголовок</label><input data-cv-k="${i}|title" value="${esc(cv.title||'')}"></div><div class="f"><label>База</label><select data-cv-b="${i}">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(x=>`<option value="${x.num}" ${x.num==cv.b?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div><div class="f"><label>Связь</label><select data-cv-k="${i}|rel">${rels.map(rl=>`<option ${rl.name==cv.rel?'selected':''}>${esc(rl.name)}</option>`).join('')||'<option value="">⚠ нет связи</option>'}</select></div></div><div class="f"><label>Колонки</label><div class="col-pick">${tcols.slice(0,22).map(tc=>`<label><input type="checkbox" class="icb" data-cv-col="${i}|${esc(tc.name)}" ${(cv.cols||[]).includes(tc.name)?'checked':''}>${esc(tc.name)}</label>`).join('')}</div></div><div style="display:flex;gap:6px"><button class="sm" data-cv-save="${i}">💾 Сохранить</button><button class="sm sec" data-cv-mv="${i}|-1">↑</button><button class="sm sec" data-cv-mv="${i}|1">↓</button><button class="sm danger" data-cv-del="${i}">Удалить</button></div></div>`;
  }).join('');
 }
 $('#bmodal_box').innerHTML=`<div class="bm-head"><h2>⚙️ ${b.icon?esc(b.icon)+' ':''}№${b.num} ${esc(b.name)}</h2><button class="sm sec" id="bb_close">Закрыть</button></div><div class="bm-tabs"><button class="tab ${dbEd.tab=='props'?'on':''}" data-bb-tab="props">Свойства (${b.props.length})</button><button class="tab ${dbEd.tab=='meta'?'on':''}" data-bb-tab="meta">База, иконка и шаблоны</button><button class="tab ${dbEd.tab=='layout'?'on':''}" data-bb-tab="layout">📐 Раскладка карточки (${(b.recLayout||[]).length})</button><button class="tab ${dbEd.tab=='cv'?'on':''}" data-bb-tab="cv">Вложенные виды (${(window.CHILD_VIEWS[String(dbEd.num)]||[]).length})</button></div><div class="bm-body">${body}</div><div class="bm-foot"><span class="cnt">При переименовании свойства или варианта списка записи обновятся автоматически</span><button class="sm" id="bb_open_db">Открыть базу №${b.num} ↗</button></div>`;
}

function renderPropDraftEditor(b,d,isNew){
 let extra='';
 if(d.type=='date')extra=`<label class="mc"><input type="checkbox" class="icb" id="pd_time" ${d.time?'checked':''}> Показывать время (часы и минуты)</label>`;
 else if(d.type=='unique_id')extra=`<div class="f"><label>Префикс автономера (например JOB, BUY, TASK)</label><input id="pd_prefix" value="${esc(d.prefix||('B'+b.num))}"></div>`;
 else if(d.type=='select'||d.type=='multi_select'){
  const opts=d.opts||(d.opts=[]);
  extra=`<div class="bsec"><h4><span>Варианты списка (${opts.length}) · переименование обновляет записи</span><button type="button" class="sm" id="pd_add_opt">+ Вариант</button></h4>${opts.map((o,i)=>`<div class="opt-row"><input data-pd-optn="${i}" value="${esc(o.name||'')}" placeholder="Название варианта"><select data-pd-optc="${i}">${COLOR_OPTS.map(([ck,cl])=>`<option value="${ck}" ${(o.color||'gray')==ck?'selected':''}>${cl}</option>`).join('')}</select><button type="button" class="mini-btn" data-pd-optmv="${i}|-1">↑</button><button type="button" class="mini-btn" data-pd-optmv="${i}|1">↓</button><button type="button" class="mini-btn del" data-pd-optdel="${i}">×</button></div>`).join('')}</div>`;
 }else if(d.type=='status'){
  const groups=(d.opts&&d.opts.status)||{to_do:[['Не начато','gray']],in_progress:[['В работе','blue']],complete:[['Завершено','green']]};
  extra=[['to_do','К выполнению'],['in_progress','В процессе'],['complete','Готово']].map(([gk,gl])=>{const arr=groups[gk]||[];return`<div class="bsec"><h4><span>${gl}</span><button type="button" class="sm" data-pd-stadd="${gk}">+ Статус</button></h4>${arr.map((it,i)=>`<div class="opt-row"><input data-pd-stn="${gk}|${i}" value="${esc(it[0]||'')}"/><select data-pd-stc="${gk}|${i}">${COLOR_OPTS.map(([ck,cl])=>`<option value="${ck}" ${(it[1]||'gray')==ck?'selected':''}>${cl}</option>`).join('')}</select><button type="button" class="mini-btn del" data-pd-stdel="${gk}|${i}">×</button></div>`).join('')}</div>`}).join('')
   +`<div class="f"><label>Статус по умолчанию</label><select id="pd_stdef">${Object.values(groups).flat().map(it=>`<option ${it[0]==(d.opts&&d.opts.default)?'selected':''}>${esc(it[0])}</option>`).join('')}</select></div>`;
 }else if(d.type=='relation'){
  const tList=Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num);
  extra=`<div class="grid2"><div class="f"><label>Связать с базой</label><select id="pd_rel_t" ${isNew?'':'disabled'}>${tList.map(x=>`<option value="${x.num}" ${x.num==d.target?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div><div class="f"><label>Лимит записей</label><select id="pd_rel_lim"><option value="0" ${!d.limit?'selected':''}>Без лимита</option><option value="1" ${d.limit==1?'selected':''}>Только 1 запись</option></select></div></div>${isNew?`<label class="mc" style="margin-bottom:6px"><input type="checkbox" class="icb" id="pd_rel_two" ${d._twoWay!==false?'checked':''}> Создать обратную связь в целевой базе</label><div class="f"><label>Имя обратной связи</label><input id="pd_rel_rev" value="${esc(d.rev||b.name)}"></div>`:`<div class="hint">Обратная связь в №${d.target}: «${esc(d.rev||'—')}»</div>`}`;
 }else if(d.type=='rollup'){
  const relProps=b.props.filter(x=>x.type=='relation'),roll=d.roll||{rel:relProps[0]?relProps[0].name:'',tbase:relProps[0]?relProps[0].target:0,tprop:'',agg:'show_original'},selRel=relProps.find(x=>x.name==roll.rel)||relProps[0],tb=selRel?window.SCHEMA[String(selRel.target)]:null;
  extra=relProps.length?`<div class="grid3"><div class="f"><label>Связь</label><select id="pd_rl_rel">${relProps.map(rp=>`<option ${rp.name==roll.rel?'selected':''}>${esc(rp.name)}</option>`).join('')}</select></div><div class="f"><label>Поле${tb?' №'+tb.num:''}</label><select id="pd_rl_tp">${tb?tb.props.map(tp=>`<option ${tp.name==roll.tprop?'selected':''}>${esc(tp.name)}</option>`).join(''):''}</select></div><div class="f"><label>Агрегация</label><select id="pd_rl_agg">${AGG_OPTS.map(([ak,al])=>`<option value="${ak}" ${roll.agg==ak?'selected':''}>${al}</option>`).join('')}</select></div></div>`:`<div class="sub-err">Сначала добавь свойство типа «Связь (Relation)».</div>`;
 }else if(d.type=='formula'){
  const _fProps=(window.SCHEMA[String(dbEd.num)]&&window.SCHEMA[String(dbEd.num)].props||[]).filter(x=>x.name!==d.name).map(x=>`prop("${esc(x.name)}")`);const _fFns=['if(','ifs(','lets(','empty(','format(','toNumber(','round(','floor(','ceil(','min(','max(','sum(','now()','today()','parseDate(','formatDate(','dateBetween(','dateAdd(','replaceAll(','trim(','padStart(','.filter(','.map(','.sum()','.length()','.first()','.unique()','.join(','.style("b","brown_background")'];const _fType=inferFormulaType(d.src||'');extra=`<div class="f"><label>Формула (Notion Formulas 2.0 + .style()) <span class="chip" id="pd_ftype">тип: ${esc(_fType)}</span></label><textarea id="pd_fsrc" style="font-family:monospace;min-height:95px;font-size:12.2px">${esc(d.src||'')}</textarea><div class="cnt" style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap">${[..._fProps.slice(0,8),..._fFns.slice(0,10)].map(tok=>`<button type="button" class="mini-btn" data-pd-ins="${esc(tok)}">${esc(tok)}</button>`).join('')}</div></div><div style="margin-bottom:8px">${b.props.filter(x=>x.name!=d.name).map(x=>`<span class="cchip" data-pd-ins='prop("${esc(x.name)}")'>${esc(x.name)}</span>`).join('')}</div><div style="display:flex;gap:8px;align-items:center"><button type="button" class="sm sec" id="pd_ftest">▶ Проверить</button><button type="button" class="sm sec" id="pd_fpre">📚 Пресеты (5.3)</button><span id="pd_fres"></span></div>`;
 }else if(d.type=='button'){
  const sp=d.spec||{},cr=sp.create||{b:1,vals:{}},hasCr=!!sp.create,hasEd=!!sp.editSelf,targetB=window.SCHEMA[String(cr.b)]||window.SCHEMA['1'];
  extra=`<div class="bsec"><h4><label class="mc" style="margin:0"><input type="checkbox" class="icb" id="pd_b_hascr" ${hasCr?'checked':''}> Создать запись в базе</label></h4>${hasCr?`<div class="grid2"><div class="f"><label>В какую базу</label><select id="pd_b_crb">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(x=>`<option value="${x.num}" ${x.num==cr.b?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div><div class="f"><label>После нажатия</label><label class="mc"><input type="checkbox" class="icb" id="pd_b_open" ${sp.openNew?'checked':''}> Открыть карточку</label></div></div>${Object.entries(cr.vals||{}).map(([k,v],i)=>`<div class="val-row"><select data-pd-crk="${i}">${targetB.props.filter(x=>!['formula','rollup','button','created_time','last_edited_time'].includes(x.type)).map(x=>`<option ${x.name==k?'selected':''}>${esc(x.name)}</option>`).join('')}</select><input data-pd-crv="${i}" value="${esc(v)}" placeholder="$TODAY, $NOW, $SELF, $TITLE"><button type="button" class="mini-btn del" data-pd-crdel="${i}">×</button></div>`).join('')}<button type="button" class="sm sec" id="pd_b_cradd">+ Поле</button>`:''}</div>
  <div class="bsec"><h4><label class="mc" style="margin:0"><input type="checkbox" class="icb" id="pd_b_hased" ${hasEd?'checked':''}> Изменить текущую запись</label></h4>${hasEd?`${Object.entries(sp.editSelf||{}).map(([k,v],i)=>`<div class="val-row"><select data-pd-edk="${i}">${b.props.filter(x=>!['formula','rollup','button','created_time','last_edited_time'].includes(x.type)).map(x=>`<option ${x.name==k?'selected':''}>${esc(x.name)}</option>`).join('')}</select><input data-pd-edv="${i}" value="${esc(v)}"><button type="button" class="mini-btn del" data-pd-eddel="${i}">×</button></div>`).join('')}<button type="button" class="sm sec" id="pd_b_edadd">+ Поле</button>`:''}</div>`;
 }
 return`<div class="bsec"><h4>${isNew?'➕ Новое свойство':'✏️ Редактирование свойства'}</h4><div class="grid3"><div class="f"><label>Название</label><input id="pd_name" value="${esc(d.name||'')}"></div><div class="f"><label>Тип</label><select id="pd_type" ${(isNew||d.type!='title')?'':'disabled'}>${PROP_TYPES.filter(([tk])=>tk!='title'||d.type=='title').map(([tk,tl])=>`<option value="${tk}" ${d.type==tk?'selected':''}>${tl}</option>`).join('')}</select></div><div class="f"><label>Видимость</label><select id="pd_vis">${VIS_OPTS.map(([vk,vl])=>`<option value="${vk}" ${d.vis==vk?'selected':''}>${vl}</option>`).join('')}</select></div></div><div class="f"><label>Подсказка</label><input id="pd_note" value="${esc(d.note&&d.note!='—'?d.note:'')}"></div>${extra}<div style="display:flex;gap:8px;margin-top:12px"><button class="sm" id="pd_save">💾 Сохранить свойство</button><button class="sm sec" id="pd_cancel">Отмена</button></div></div>`;
}

// === MODAL 2: PAGE EDITOR ===
let pgEd={id:null,tab:'head'};
function openPageBuilder(pid,tab='head'){if(!P_MAP[pid])return;pgEd={id:pid,tab};renderPageBuilder();$('#pmodal').className='modal on'}
function getBlockAtPath(p,pathStr){const parts=pathStr.split('.');let cur={blocks:p.blocks};for(const seg of parts){if(seg.startsWith('ct'))cur=cur.tabs[+seg.slice(2)].block;else if(seg.startsWith('c'))cur=cur.cols[+seg.slice(1)];else if(seg.startsWith('t'))cur=cur.blocks[+seg.slice(1)];else cur=cur.blocks[+seg]}return cur}
function getParentArrAtPath(p,pathStr){const parts=pathStr.split('.'),last=parts.pop(),parent=parts.length?getBlockAtPath(p,parts.join('.')):{blocks:p.blocks};if(last.startsWith('ct'))return{arr:parent.tabs,idx:+last.slice(2)};if(last.startsWith('c'))return{arr:parent.cols,idx:+last.slice(1)};if(last.startsWith('t'))return{arr:parent.blocks,idx:+last.slice(1)};return{arr:parent.blocks,idx:+last}}

function renderPageBuilder(){
 const p=P_MAP[pgEd.id];if(!p){$('#pmodal').className='modal';return}
 const isCustom=!BASE_PAGES.some(x=>x.id==p.id),isMod=!!C.DB.rec['__meta_page_'+p.id],roots=PAGES.filter(x=>x.id!=p.id);
 let body='';
 if(pgEd.tab=='head'){
  body=`<div class="bsec"><h4>Шапка страницы</h4><div class="grid2"><div class="f"><label>Смайлик</label><input id="pe_icon" value="${esc(p.icon||'')}">${emojiBar('pe_icon')}</div><div class="f"><label>Название</label><input id="pe_title" value="${esc(p.title||'')}"></div></div>
  <div class="grid2"><div class="f"><label>Подзаголовок</label><input id="pe_sub" value="${esc(p.sub||'')}"></div><div class="f"><label>Родитель в меню</label><select id="pe_parent"><option value="">— Верхний уровень —</option>${roots.map(x=>`<option value="${esc(x.id)}" ${p.parent==x.id?'selected':''}>${esc(x.icon||'')} ${esc(x.title)}</option>`).join('')}</select></div></div>
  <div class="grid2"><div class="f"><label>Обложка страницы (Canva / Unsplash / пресет)</label><div class="file-row"><input id="pe_cover" value="${esc(p.cover||'')}" placeholder="preset:travertine или https://..."><button type="button" class="sm sec" data-upfile="cover|${esc(p.id)}" title="Загрузить картинку">📤</button></div><div style="margin-top:4px">${Object.entries(COVERS).map(([k,l])=>`<span class="cchip" data-pe-cov="${k}">${l}</span>`).join('')}</div></div><div><div class="grid2"><div class="f"><label>Высота обложки (px)</label><input type="number" min="80" max="340" id="pe_covh" value="${Number(p.coverH||168)}"></div><div class="f"><label>Позиция по Y (%)</label><input type="number" min="0" max="100" id="pe_covy" value="${Number(p.coverY||50)}"></div></div><div class="f"><label>Иконка-картинка (PNG / Canva, вместо эмодзи)</label><div class="file-row"><input id="pe_iconimg" value="${esc(p.iconImg||'')}" placeholder="URL или 📤 загрузить"><button type="button" class="sm sec" data-upfile="iconimg|${esc(p.id)}">📤</button></div></div></div></div>
  <div class="f"><label>🖼 Индивидуальный фон (обои) именно этой страницы</label><div class="file-row"><input id="pe_pagebg" value="${esc(p.pageBg||'')}" placeholder="Пусто = общий фон из 🛠 Настройки → Тема"><button type="button" class="sm sec" data-upfile="pagebg|${esc(p.id)}">📤</button></div></div>
  <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:10px">
   <label class="mc"><input type="checkbox" class="icb" id="pe_gflt" ${p.globalFilter?'checked':''}> 🎛 Глобальный фильтр дашборда (A9)</label>
   <label class="mc"><input type="checkbox" class="icb" id="pe_lock" ${p.locked?'checked':''}> 🔒 Замок страницы (A18)</label>
   <label class="mc"><input type="checkbox" class="icb" id="pe_arch" ${p.archived?'checked':''}> 📦 В архив (скрыть из меню)</label>
  </div>
  <div class="f"><label>Цитата / Аят</label><textarea id="pe_ayat">${esc(p.ayat||'')}</textarea></div>
  <div class="f"><label>Мотивация / Описание</label><textarea id="pe_mot">${esc(p.mot||'')}</textarea></div>
  <div class="f"><label>Шлюзы навигации</label><div class="col-pick">${PAGES.filter(x=>x.id!=p.id).map(x=>`<label><input type="checkbox" class="icb" data-pe-lnk="${esc(x.id)}" ${(p.links||[]).includes(x.id)?'checked':''}>${esc(x.icon||'')} ${esc(x.title)}</label>`).join('')}</div></div>
  <label class="mc"><input type="checkbox" class="icb" id="pe_hide" ${(APP_CFG.hiddenPages||[]).includes(p.id)?'checked':''}> Скрыть из левого меню</label></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="sm" id="pe_save_head">💾 Сохранить шапку</button>${!isCustom&&isMod?`<button class="sm sec" id="pe_reset">↺ Сбросить</button>`:''}${isCustom?`<button class="sm danger" id="pe_del">🗑 Удалить</button>`:''}</div>`;
 }else if(pgEd.tab=='btns'){
  const btns=p.btns||[];
  body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span class="cnt">Кнопки в шапке страницы</span><button class="sm" id="pe_add_btn">+ Кнопка</button></div>`
  +btns.map((btn,i)=>{const sp=btn.special||'';return`<div class="tab-ed"><div class="grid3"><div class="f"><label>Текст кнопки</label><input data-pb-k="${i}|label" value="${esc(btn.label||'')}"></div><div class="f"><label>Действие</label><select data-pb-sp="${i}"><option value="" ${!sp?'selected':''}>Создать запись в базе</option><option value="create_day" ${sp=='create_day'?'selected':''}>🌱 Создать день (№3 + №4)</option><option value="reschedule_overdue" ${sp=='reschedule_overdue'?'selected':''}>🚑 Перенести просроченные</option></select></div>${!sp?`<div class="f"><label>База</label><select data-pb-b="${i}">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(x=>`<option value="${x.num}" ${x.num==btn.b?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div>`:'<div></div>'}</div>${!sp?`<div class="f"><label>Предзаполненные поля (JSON)</label><input data-pb-vals="${i}" value="${esc(JSON.stringify(btn.vals||{}))}" style="font-family:monospace;font-size:12px"></div>`:''}<div style="display:flex;gap:5px"><button class="sm" data-pb-save="${i}">💾 Сохранить</button><button class="sm sec" data-pb-mv="${i}|-1">↑</button><button class="sm sec" data-pb-mv="${i}|1">↓</button><button class="sm danger" data-pb-del="${i}">Удалить</button></div></div>`}).join('');
 }else if(pgEd.tab=='blocks'){
  body=`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px"><button class="sm" data-pe-addblk="views">+ Вид / График</button><button class="sm" data-pe-addblk="image">+ 🖼️ Картинка / Canva</button><button class="sm" data-pe-addblk="embed">+ 🧩 Встройка (Canva/Indify)</button><button class="sm sec" data-pe-addblk="widget">+ 🎨 Виджет</button><button class="sm sec" data-pe-addblk="banner">+ ✨ Баннер</button><button class="sm sec" data-pe-addblk="html">+ Текст</button><button class="sm sec" data-pe-addblk="toggle">+ Toggle</button><button class="sm sec" data-pe-addblk="row">+ 2 кол.</button><button class="sm sec" data-pe-addblk="row3">+ 3 кол.</button><button class="sm sec" data-pe-addblk="ctabs">+ 🗂 Вкладки (Tabs)</button><button class="sm sec" data-pe-addblk="synced">+ 🔄 Синхро</button></div>`
  +(p.blocks||[]).map((blk,i)=>renderBlockEditorCard(blk,String(i),i,(p.blocks||[]).length)).join('');
 }
 $('#pmodal_box').innerHTML=`<div class="bm-head"><h2>✏️ Страница: ${esc(p.icon||'')} ${esc(p.title)}</h2><button class="sm sec" id="pe_close">Закрыть</button></div><div class="bm-tabs"><button class="tab ${pgEd.tab=='head'?'on':''}" data-pe-tab="head">Шапка и обложка</button><button class="tab ${pgEd.tab=='btns'?'on':''}" data-pe-tab="btns">Кнопки (${(p.btns||[]).length})</button><button class="tab ${pgEd.tab=='blocks'?'on':''}" data-pe-tab="blocks">Блоки и диаграммы (${(p.blocks||[]).length})</button></div><div class="bm-body">${body}</div><div class="bm-foot"><span class="cnt">ID: ${esc(p.id)}</span><button class="sm" id="pe_save_all">✓ Готово</button></div>`;
}

function renderBlockEditorCard(blk,path,idx,len){
 const mvActs=`<div class="mini-acts"><button type="button" class="mini-btn" data-bk-mv="${path}|-1" ${idx==0?'disabled':''}>↑</button><button type="button" class="mini-btn" data-bk-mv="${path}|1" ${idx==len-1?'disabled':''}>↓</button><button type="button" class="mini-btn del" data-bk-del="${path}">🗑</button></div>`;
 if(blk.type=='image'){
  return`<div class="blk-card"><div class="blk-top"><b>🖼️ Картинка / Макет из Canva</b>${mvActs}</div>
  <div class="f"><label>Изображение (загрузи PNG/JPG из Canva или вставь URL)</label><div class="file-row"><input data-bk-k="${path}|url" value="${esc(blk.url||'')}" placeholder="https://... или 📤 загрузить"><button type="button" class="sm sec" data-upfile="blkimg|${path}">📤</button></div></div>
  <div class="grid3"><div class="f"><label>Высота (px)</label><input type="number" min="80" max="650" data-bk-k="${path}|height" value="${Number(blk.height)||220}"></div><div class="f"><label>Подгонка</label><select data-bk-k="${path}|fit"><option value="cover" ${blk.fit!='contain'?'selected':''}>Заполнить (cover)</option><option value="contain" ${blk.fit=='contain'?'selected':''}>Вписать макет целиком</option></select></div><div class="f"><label>Ссылка при клике (page:4.1 или URL)</label><input data-bk-k="${path}|link" value="${esc(blk.link||'')}" placeholder="page:4.1"></div></div>
  <div class="f"><label>Подпись (необязательно)</label><input data-bk-k="${path}|caption" value="${esc(blk.caption||'')}"></div>
  <button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button></div>`;
 }
 if(blk.type=='embed'){
  return`<div class="blk-card"><div class="blk-top"><b>🧩 Встройка (Canva / Indify / Spotify / YouTube / Карта)</b>${mvActs}</div>
  <div class="grid2"><div class="f"><label>Заголовок рамки</label><input data-bk-k="${path}|title" value="${esc(blk.title||'Макет Canva')}"></div><div class="f"><label>Высота (px)</label><input type="number" min="150" max="800" data-bk-k="${path}|height" value="${Number(blk.height)||380}"></div></div>
  <div class="f"><label>Ссылка или HTML-код &lt;iframe&gt; (Canva Share → Embed / ссылка вида canva.com/design/...)</label><input data-bk-k="${path}|url" value="${esc(blk.url||'')}" placeholder="https://www.canva.com/design/.../view?embed"></div>
  <button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button></div>`;
 }
 if(blk.type=='widget'){
  const imgs=blk.images||['','','',''];
  return`<div class="blk-card"><div class="blk-top"><b>🎨 Эстетичный виджет</b>${mvActs}</div>
  <div class="grid2"><div class="f"><label>Тип виджета</label><select data-bk-wkind="${path}">${[['clock_progress','🕰 Часы + Прогресс года/месяца'],['prayer','🕌 Время намазов + Хиджра (B5)'],['heatmap','🟩 Тепловая карта года 365д (B4)'],['kbju','🥗 Дневная норма КБЖУ (B10)'],['reno_dash','🏡 Смета ремонта по комнатам (B19)'],['review_insights','🧠 Авто-выводы периода (Обзоры)'],['clock','🕰 Только часы и приветствие'],['progress','📊 Прогресс года/месяца/недели'],['countdown','⏳ Обратный отсчёт до даты'],['collage','🖼 Фото-коллаж (2–4 фото)']].map(([wk,wl])=>`<option value="${wk}" ${(blk.kind||'clock_progress')==wk?'selected':''}>${wl}</option>`).join('')}</select></div><div class="f"><label>Заголовок</label><input data-bk-k="${path}|title" value="${esc(blk.title||'')}"></div></div>
  ${blk.kind=='countdown'?`<div class="grid2"><div class="f"><label>Целевая дата</label><input type="date" data-bk-k="${path}|targetDate" value="${esc(blk.targetDate||'')}"></div><div class="f"><label>Подпись</label><input data-bk-k="${path}|subtitle" value="${esc(blk.subtitle||'')}"></div></div>`:(blk.kind=='collage'?`<div class="grid2">${[0,1,2,3].map(ci=>`<div class="f"><label>Фото ${ci+1}</label><div class="file-row"><input data-bk-cimg="${path}|${ci}" value="${esc(imgs[ci]||'')}" placeholder="URL или 📤"><button type="button" class="sm sec" data-upfile="cimg|${path}|${ci}">📤</button></div></div>`).join('')}</div>`:`<div class="f"><label>Приветствие / Подпись (пусто = авто по времени суток)</label><input data-bk-k="${path}|subtitle" value="${esc(blk.subtitle||'')}"></div>`)}
  <button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button></div>`;
 }
 if(blk.type=='banner'){
  return`<div class="blk-card"><div class="blk-top"><b>✨ Баннер / Декоративный заголовок</b>${mvActs}</div>
  <div class="grid3"><div class="f"><label>Текст заголовка</label><input data-bk-k="${path}|title" value="${esc(blk.title||'')}"></div><div class="f"><label>Стиль</label><select data-bk-k="${path}|style"><option value="line" ${blk.style!='pill'?'selected':''}>Линия по центру</option><option value="pill" ${blk.style=='pill'?'selected':''}>Плашка (Brown)</option></select></div><div class="f"><label>Подзаголовок (для плашки)</label><input data-bk-k="${path}|subtitle" value="${esc(blk.subtitle||'')}"></div></div>
  <button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button></div>`;
 }
 if(blk.type=='ctabs'){
  const tabs=blk.tabs||[];
  return`<div class="blk-card"><div class="blk-top"><b>🗂 Вкладки контента (Tabs Block · A14)</b>${mvActs}</div><div style="margin-bottom:6px"><button type="button" class="sm" data-ct-add="${path}">+ Вкладка</button></div>${tabs.map((tb,ti)=>`<div class="tab-ed"><div class="file-row" style="margin-bottom:6px"><input data-ct-nm="${path}|${ti}" value="${esc(tb.name||'Вкладка')}" placeholder="Название вкладки"><button type="button" class="mini-btn del" data-ct-del="${path}|${ti}">×</button></div>${renderBlockEditorCard(tb.block,path+'.ct'+ti,ti,tabs.length)}</div>`).join('')}</div>`;
 }
 if(blk.type=='synced'){
  return`<div class="blk-card"><div class="blk-top"><b>🔄 Синхроблок (Synced Block)</b>${mvActs}</div><div class="f"><label>Выбрать синхроблок</label><select data-bk-k="${path}|syncId">${Object.values(SYNC_BLOCKS).map(sb=>`<option value="${esc(sb.id)}" ${sb.id==blk.syncId?'selected':''}>${esc(sb.title)}</option>`).join('')}</select></div><button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button></div>`;
 }
 if(blk.type=='html'){
  const txt=blk.text!=null?blk.text:stripHtmlToText(blk.content||'');
  return`<div class="blk-card"><div class="blk-top"><b>📝 Текст / Callout</b>${mvActs}</div><div class="grid2"><div class="f"><label>Заголовок</label><input data-bk-k="${path}|title" value="${esc(blk.title||'')}"></div><div class="f"><label>Фон</label><select data-bk-k="${path}|style"><option value="default" ${blk.style!='brown'?'selected':''}>Светлый</option><option value="brown" ${blk.style=='brown'?'selected':''}>Brown Callout</option></select></div></div><div class="f"><label>Текст (**жирный**, *курсив*, [ссылка](https://...))</label><textarea data-bk-text="${path}">${esc(txt)}</textarea></div><button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button></div>`;
 }
 if(blk.type=='toggle'){
  const hasKids=Array.isArray(blk.blocks)&&blk.blocks.length>0,txt=blk.text!=null?blk.text:(!hasKids&&blk.content?stripHtmlToText(blk.content):'');
  return`<div class="blk-card"><div class="blk-top"><b>▸ Сворачиваемый блок</b>${mvActs}</div><div class="f"><label>Заголовок</label><input data-bk-k="${path}|title" value="${esc(blk.title||'')}"></div>${!hasKids?`<div class="f"><label>Текст внутри</label><textarea data-bk-text="${path}">${esc(txt)}</textarea></div>`:''}<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить</button><button type="button" class="sm sec" data-bk-addkid="${path}|views">+ Вид</button><button type="button" class="sm sec" data-bk-addkid="${path}|html">+ Текст</button></div>${hasKids?`<div style="padding-left:12px;border-left:2px solid var(--line-d)">${blk.blocks.map((kb,ki)=>renderBlockEditorCard(kb,path+'.t'+ki,ki,blk.blocks.length)).join('')}</div>`:''}</div>`;
 }
 if(blk.type=='row')return`<div class="blk-card"><div class="blk-top"><b>▦ Колонки (${(blk.cols||[]).length})</b>${mvActs}</div><div class="${(blk.cols||[]).length>=3?'grid3':'grid2'}">${(blk.cols||[]).map((cb,ci)=>`<div><div class="cnt" style="margin-bottom:4px">Колонка ${ci+1}</div>${renderBlockEditorCard(cb,path+'.c'+ci,ci,blk.cols.length)}</div>`).join('')}</div></div>`;
 if(blk.type=='hub')return`<div class="blk-card"><div class="blk-top"><b>🧭 Хаб ссылок</b>${mvActs}</div>${(blk.groups||[]).map((g,gi)=>`<div class="tab-ed"><div class="f"><label>Группа ${gi+1}</label><input data-hub-t="${path}|${gi}" value="${esc(g.title||'')}"></div><div class="col-pick">${PAGES.map(pg=>`<label><input type="checkbox" class="icb" data-hub-p="${path}|${gi}|${esc(pg.id)}" ${(g.pages||[]).includes(pg.id)?'checked':''}>${esc(pg.icon||'')} ${esc(pg.title)}</label>`).join('')}</div></div>`).join('')}<button type="button" class="sm sec" style="margin-top:6px" data-bk-savehub="${path}">💾 Сохранить хаб</button></div>`;
 if(blk.type=='core_bases')return`<div class="blk-card"><div class="blk-top"><b>🏛️ Контуры и базы</b>${mvActs}</div></div>`;
 if(blk.type=='views'){
  const tabs=blk.tabs||[];
  return`<div class="blk-card"><div class="blk-top"><b>📊 Блок видов / диаграмм</b>${mvActs}</div><div class="grid3"><div class="f"><label>Заголовок</label><input data-bk-k="${path}|title" value="${esc(blk.title||'')}"></div><div class="f"><label>Подсказка</label><input data-bk-k="${path}|hint" value="${esc(blk.hint||'')}"></div><div class="f"><label>Стиль</label><select data-bk-k="${path}|style"><option value="" ${blk.style!='callout'?'selected':''}>Обычный</option><option value="callout" ${blk.style=='callout'?'selected':''}>Brown Callout</option></select></div></div><div style="display:flex;gap:6px;margin-bottom:6px"><button type="button" class="sm sec" data-bk-save="${path}">💾 Сохранить блок</button><button type="button" class="sm" data-bk-addtab="${path}">+ Вкладка</button></div>`
  +tabs.map((tab,ti)=>{
   const tb=window.SCHEMA[String(tab.b)],tprops=tb?tb.props.filter(x=>x.type!='button'):[],cf=tab.customFilter||[],ch=tab.chart||{type:'bar',x:'',y:'',group:'',agg:'sum'};
   const dateProps=tprops.filter(x=>x.type=='date');
   return`<div class="tab-ed"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>Вкладка: ${esc(tab.name||'Без имени')}</b><div class="mini-acts"><button type="button" class="mini-btn" data-tb-mv="${path}|${ti}|-1" ${ti==0?'disabled':''}>↑</button><button type="button" class="mini-btn" data-tb-mv="${path}|${ti}|1" ${ti==tabs.length-1?'disabled':''}>↓</button><button type="button" class="mini-btn" data-tb-dup="${path}|${ti}" title="Дублировать представление">⧉</button><button type="button" class="mini-btn" data-tb-lnk="${ti}" title="Копировать ссылку на вид">🔗</button><button type="button" class="mini-btn del" data-tb-del="${path}|${ti}">×</button></div></div>
   <div class="grid3"><div class="f"><label>Имя вкладки</label><input data-tb-k="${path}|${ti}|name" value="${esc(tab.name||'')}"></div><div class="f"><label>База</label><select data-tb-b="${path}|${ti}">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(x=>`<option value="${x.num}" ${x.num==tab.b?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div><div class="f"><label>Режим</label><select data-tb-mode="${path}|${ti}">${[['table','Таблица'],['list','Список'],['board','Канбан'],['gallery','Галерея'],['masonry','Плитка (Pinterest)'],['feed','Лента (Feed)'],['calendar','Календарь'],['timeline','Таймлайн (Гант)'],['map','Карта (Map)'],['chart','Диаграмма / KPI'],['dashboard','Панель (Dashboard)']].map(([m,ml])=>`<option value="${m}" ${tab.mode==m?'selected':''}>${ml}</option>`).join('')}</select></div></div>
   ${tab.mode=='chart'?`<div class="bsec" style="margin:6px 0"><h4>Настройки диаграммы</h4><div class="grid3"><div class="f"><label>Тип графика</label><select data-ch-k="${path}|${ti}|type">${[['bar','Столбцы (Bar)'],['hbar','Горизонтальные (H-Bar)'],['line','Линия (Line)'],['donut','Кольцо (Donut)'],['radar','Радар / Колесо (Radar)'],['kpi','KPI-плашка']].map(([ck,cl])=>`<option value="${ck}" ${ch.type==ck?'selected':''}>${cl}</option>`).join('')}</select></div><div class="f"><label>Ось X / Категория</label><select data-ch-k="${path}|${ti}|x"><option value="">— авто —</option>${tprops.map(pr=>`<option ${pr.name==ch.x?'selected':''}>${esc(pr.name)}</option>`).join('')}</select></div><div class="f"><label>Ось Y / Число</label><select data-ch-k="${path}|${ti}|y"><option value="">(Кол-во записей)</option>${tprops.map(pr=>`<option ${pr.name==ch.y?'selected':''}>${esc(pr.name)}</option>`).join('')}</select></div></div><div class="grid3"><div class="f"><label>Агрегация</label><select data-ch-k="${path}|${ti}|agg">${[['sum','Сумма'],['avg','Среднее'],['count','Количество'],['max','Максимум'],['min','Минимум']].map(([ak,al])=>`<option value="${ak}" ${(ch.agg||'sum')==ak?'selected':''}>${al}</option>`).join('')}</select></div><div class="f"><label>Выбор группы (опц.)</label><select data-ch-k="${path}|${ti}|group"><option value="">— нет —</option>${tprops.map(pr=>`<option ${pr.name==ch.group?'selected':''}>${esc(pr.name)}</option>`).join('')}</select></div><div class="f"><label>Макс. шкалы (для Radar)</label><input type="number" data-ch-k="${path}|${ti}|max" value="${ch.max||10}"></div></div></div>`:''}
   <div class="grid3">
    <div class="f"><label>2-я группировка / Дорожки (A5)</label><select data-tb-k="${path}|${ti}|subGroup"><option value="">— нет —</option>${tprops.map(tp=>`<option value="${esc(tp.name)}" ${tab.subGroup==tp.name?'selected':''}>${esc(tp.name)}</option>`).join('')}</select></div>
    <div class="f"><label>Условная подсветка (A1)</label><select data-tb-k="${path}|${ti}|autoColor"><option value="true" ${tab.autoColor!==false&&tab.autoColor!=='false'?'selected':''}>Умная авто-подсветка</option><option value="false" ${tab.autoColor===false||tab.autoColor==='false'?'selected':''}>Выкл</option></select></div>
    <div class="f"><label>Таблица: перенос / закрепление</label><div style="display:flex;gap:8px;padding-top:4px"><label class="mc"><input type="checkbox" class="icb" data-tb-cb="${path}|${ti}|tblWrap" ${tab.tblWrap?'checked':''}>Перенос</label><label class="mc"><input type="checkbox" class="icb" data-tb-cb="${path}|${ti}|tblFreeze" ${tab.tblFreeze?'checked':''}>Закр. 1-ю</label></div></div>
   </div>
   <div class="bsec" style="margin:6px 0;padding:8px 10px"><h4><span>🎨 Свои правила подсветки строк/карточек (${(tab.condColors||[]).length})</span><button type="button" class="mini-btn pri" data-cc-add="${path}|${ti}">+ Правило цвета</button></h4>
    ${(tab.condColors||[]).map((cc,ci)=>`<div class="val-row">
     <select data-cc-k="${path}|${ti}|${ci}|prop">${tprops.map(tp=>`<option value="${esc(tp.name)}" ${cc.prop==tp.name?'selected':''}>${esc(tp.name)}</option>`).join('')}</select>
     <select data-cc-k="${path}|${ti}|${ci}|op" style="max-width:110px">${[['eq','='],['neq','≠'],['contains','содержит'],['gt','>'],['lt','<'],['empty','пусто']].map(([ok,ol])=>`<option value="${ok}" ${(cc.op||'eq')==ok?'selected':''}>${ol}</option>`).join('')}</select>
     <input data-cc-k="${path}|${ti}|${ci}|val" value="${esc(cc.val||'')}" placeholder="Значение">
     <select data-cc-k="${path}|${ti}|${ci}|bg" style="max-width:105px">${[['red','🔴 Красный'],['amber','🟡 Янтарь'],['green','🟢 Зелёный'],['blue','🔵 Синий'],['brown','🤎 Беж']].map(([bk,bl])=>`<option value="${bk}" ${(cc.bg||'amber')==bk?'selected':''}>${bl}</option>`).join('')}</select>
     <button type="button" class="mini-btn del" data-cc-del="${path}|${ti}|${ci}">×</button>
    </div>`).join('')||'<div class="cnt">Пусто = используется умная авто-подсветка (просрочка / MIT / готово).</div>'}
   </div>
   ${tab.mode=='gallery'?`<div class="grid2"><div class="f"><label>Размер карточек галереи</label><select data-tb-k="${path}|${ti}|cardSize"><option value="" ${!tab.cardSize?'selected':''}>Средние (стандарт)</option><option value="sm" ${tab.cardSize=='sm'?'selected':''}>Компактные (Small)</option><option value="lg" ${tab.cardSize=='lg'?'selected':''}>Крупные (Large)</option></select></div><div class="f"><label>Подгонка фото на карточке</label><select data-tb-k="${path}|${ti}|cardFit"><option value="" ${tab.cardFit!='contain'?'selected':''}>Заполнить (обрезка)</option><option value="contain" ${tab.cardFit=='contain'?'selected':''}>Вписать целиком (для Canva)</option></select></div></div>`:''}
   ${(tab.mode=='timeline'||tab.mode=='calendar')?`<div class="grid2"><div class="f"><label>Поле даты старта</label><select data-tb-k="${path}|${ti}|dateProp"><option value="">Дата</option>${dateProps.map(pr=>`<option ${pr.name==tab.dateProp?'selected':''}>${esc(pr.name)}</option>`).join('')}</select></div><div class="f"><label>Поле даты окончания (для Таймлайна)</label><select data-tb-k="${path}|${ti}|endProp"><option value="">— из диапазона старта —</option>${dateProps.map(pr=>`<option ${pr.name==tab.endProp?'selected':''}>${esc(pr.name)}</option>`).join('')}</select></div></div>`:''}
   <div class="grid3"><div class="f"><label>Встроенный фильтр</label><select data-tb-k="${path}|${ti}|filter">${BUILTIN_FILTERS.map(([fk,fl])=>`<option value="${fk}" ${(tab.filter||'')==fk?'selected':''}>${fl}</option>`).join('')}</select></div><div class="f"><label>Группировка</label><select data-tb-k="${path}|${ti}|group"><option value="">— нет —</option>${tprops.map(pr=>`<option ${pr.name==tab.group?'selected':''}>${esc(pr.name)}</option>`).join('')}</select></div><div class="f"><label>Лимит (0 = все)</label><input type="number" data-tb-k="${path}|${ti}|limit" value="${tab.limit||0}"></div></div>
   <div class="grid2"><div class="f"><label>Сортировка</label><select data-tb-k="${path}|${ti}|sort"><option value="" ${!tab.sort?'selected':''}>Новые сверху</option><option value="date_desc" ${tab.sort=='date_desc'?'selected':''}>По «Дата» ↓</option>${tprops.map(pr=>`<option value="prop:${esc(pr.name)}:asc" ${tab.sort=='prop:'+pr.name+':asc'?'selected':''}>${esc(pr.name)} ↑</option><option value="prop:${esc(pr.name)}:desc" ${tab.sort=='prop:'+pr.name+':desc'?'selected':''}>${esc(pr.name)} ↓</option>`).join('')}</select></div><div class="f"><label>Быстрый ввод</label><label class="mc"><input type="checkbox" class="icb" data-tb-qa="${path}|${ti}" ${tab.quickAdd?'checked':''}> Строка «+ Быстро добавить…»</label></div></div>
   <div class="f"><label><span>Свои условия фильтра (${cf.length})</span><select data-cf-mode="${path}|${ti}" style="width:auto;padding:2px 6px;font-size:11px"><option value="all" ${tab.customFilterMode!='any'?'selected':''}>Совпадают ВСЕ (И)</option><option value="any" ${tab.customFilterMode=='any'?'selected':''}>Совпадает ЛЮБОЕ (ИЛИ)</option></select></label>
    ${cf.map((ru,ri)=>`<div class="val-row"><select data-cf-k="${path}|${ti}|${ri}|prop">${tb?tb.props.map(pr=>`<option ${pr.name==ru.prop?'selected':''}>${esc(pr.name)}</option>`).join(''):''}</select><select data-cf-k="${path}|${ti}|${ri}|op">${[['eq','='],['neq','≠'],['contains','содержит'],['ncontains','не содержит'],['empty','пусто'],['nempty','не пусто'],['checked','✓'],['unchecked','☐'],['gt','>'],['gte','≥'],['lt','<'],['lte','≤'],['is_today','сегодня'],['is_past','прошло'],['is_future','будущее']].map(([ok,ol])=>`<option value="${ok}" ${ru.op==ok?'selected':''}>${ol}</option>`).join('')}</select><input data-cf-k="${path}|${ti}|${ri}|val" value="${esc(ru.val||'')}" placeholder="значение"><button type="button" class="mini-btn del" data-cf-del="${path}|${ti}|${ri}">×</button></div>`).join('')}
    <button type="button" class="mini-btn" data-cf-add="${path}|${ti}">+ Условие</button></div>
   ${tab.mode!='chart'&&tab.mode!='timeline'?`<div class="f"><label>Колонки</label><div class="col-pick">${tb?tb.props.map(pr=>`<label><input type="checkbox" class="icb" data-tb-col="${path}|${ti}|${esc(pr.name)}" ${(tab.cols||[]).includes(pr.name)?'checked':''}>${esc(pr.name)}</label>`).join(''):''}</div></div>`:''}
   <button type="button" class="sm pri" data-tb-save="${path}|${ti}">💾 Сохранить вкладку</button></div>`;
  }).join('')+`</div>`;
 }
 return'';
}

// === MODAL 3: GLOBAL APP BUILDER (Brand, Pages, Bases, Automations, Synced Blocks, Backup) ===
let appEd={tab:'brand'};
function openAppBuilder(tab='brand'){appEd={tab};renderAppBuilder();$('#amodel').className='modal on'}
function renderAppBuilder(){
 let body='';
 if(appEd.tab=='brand'){
  const t={...(APP_CFG.darkMode?THEMES.dark:THEMES.oatmilk),...(APP_CFG.theme||{})};
  body=`<div class="bsec"><h4>Название и смайлик приложения</h4><div class="grid3"><div class="f"><label>Смайлик</label><input id="ap_icon" value="${esc(APP_CFG.icon||'🥥')}">${emojiBar('ap_icon')}</div><div class="f"><label>Название</label><input id="ap_title" value="${esc(APP_CFG.title||'Life OS')}"></div><div class="f"><label>Подпись (пусто = авто)</label><input id="ap_sub" value="${esc(APP_CFG.subtitle||'')}"></div></div>
  <div class="grid2"><div class="f"><label>Шрифт</label><select id="ap_font"><option value='Georgia,"Times New Roman",serif' ${(APP_CFG.font||'').includes('Georgia')?'selected':''}>Serif (Georgia)</option><option value='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' ${(APP_CFG.font||'').includes('sans-serif')?'selected':''}>Sans-serif</option><option value='ui-monospace,SFMono-Regular,Menlo,monospace' ${(APP_CFG.font||'').includes('monospace')?'selected':''}>Mono</option></select></div><div class="f"><label>Размер текста</label><select id="ap_fs"><option value="13px" ${APP_CFG.fs=='13px'?'selected':''}>13px</option><option value="14px" ${!APP_CFG.fs||APP_CFG.fs=='14px'?'selected':''}>14px</option><option value="15px" ${APP_CFG.fs=='15px'?'selected':''}>15px</option></select></div></div></div>
  <div class="bsec"><h4>Готовые темы (включая тёмную)</h4><div class="theme-grid">${Object.entries(THEMES).map(([tk,tv])=>`<div class="theme-card" data-ap-theme="${tk}"><span class="theme-sw" style="background:linear-gradient(135deg,${tv.bg} 50%,${tv.brown} 50%)"></span><span><b>${tv.label}</b></span></div>`).join('')}</div>
  <h4>Свои цвета</h4><div class="grid3"><div class="color-row"><input type="color" id="ap_c_bg" value="${t.bg}"><span>Фон</span></div><div class="color-row"><input type="color" id="ap_c_side" value="${t.side}"><span>Меню</span></div><div class="color-row"><input type="color" id="ap_c_card" value="${t.card}"><span>Карточки</span></div><div class="color-row"><input type="color" id="ap_c_brownBg" value="${t.brownBg}"><span>Callout</span></div><div class="color-row"><input type="color" id="ap_c_brown" value="${t.brown}"><span>Акцент</span></div><div class="color-row"><input type="color" id="ap_c_ink" value="${t.ink}"><span>Текст</span></div></div></div>
  <div class="bsec"><h4>🖼 Фоновая картинка (обои) всего Life OS и эффект стекла</h4>
   <div class="f"><label>Картинка на фон (URL с Pinterest/Unsplash или 📤 загрузить фото / макет из Canva)</label><div class="file-row"><input id="ap_bgimg" value="${esc(APP_CFG.bgImage||'')}" placeholder="Пусто = чистый цвет темы"><button type="button" class="sm sec" data-upfile="appbg|1">📤</button>${APP_CFG.bgImage?'<button type="button" class="sm sec" id="ap_bgclr">✕</button>':''}</div></div>
   <div class="grid3">
    <div class="f"><label>Мягкость подложки (вуаль: ${Math.round((APP_CFG.bgOpacity!=null?APP_CFG.bgOpacity:0.8)*100)}%)</label><input type="range" min="35" max="95" id="ap_bgop" value="${Math.round((APP_CFG.bgOpacity!=null?APP_CFG.bgOpacity:0.8)*100)}"></div>
    <div class="f"><label>Размытие фона (${Number(APP_CFG.bgBlur)||0} px)</label><input type="range" min="0" max="14" id="ap_bgblur" value="${Number(APP_CFG.bgBlur)||0}"></div>
    <div class="f"><label>Карточки поверх фона</label><label class="mc"><input type="checkbox" class="icb" id="ap_glass" ${APP_CFG.glassCards!==false?'checked':''}> ✨ Матовое стекло</label></div>
   </div></div>
  <button class="sm" id="ap_save_brand">💾 Сохранить оформление</button>`;
 }else if(appEd.tab=='pages'){
  const hidden=new Set(APP_CFG.hiddenPages||[]);
  body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px"><span class="cnt">Смайлики, названия, порядок и видимость</span><button class="sm" id="ap_new_page">+ Новая страница</button></div>`
  +PAGES.map((pg,i)=>`<div class="pg-card"><div class="mini-acts"><button type="button" class="mini-btn" data-ap-pgmv="${i}|-1" ${i==0?'disabled':''}>↑</button><button type="button" class="mini-btn" data-ap-pgmv="${i}|1" ${i==PAGES.length-1?'disabled':''}>↓</button></div><input class="pg-ico" data-ap-pgi="${esc(pg.id)}" value="${esc(pg.icon||'')}"><input class="pg-tit" data-ap-pgt="${esc(pg.id)}" value="${esc(pg.title||'')}"><label class="mc" style="margin:0;font-size:11.8px"><input type="checkbox" class="icb" data-ap-pgh="${esc(pg.id)}" ${!hidden.has(pg.id)?'checked':''}> в меню</label><button type="button" class="mini-btn pri" data-ap-pged="${esc(pg.id)}">✏️ Блоки</button></div>`).join('')
  +`<div style="margin-top:8px"><button class="sm" id="ap_save_pages">💾 Сохранить страницы</button></div>`;
 }else if(appEd.tab=='bases'){
  body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px"><button class="sm" id="new_base_btn">+ Новая база</button><button class="sm sec" id="ap_new_cont">+ Новый контур</button></div>`
  +CONT.map(([cn,arr],ci)=>`<div class="bsec"><h4><input data-ap-cn="${ci}" value="${esc(cn)}" style="border:1px solid var(--line-d);border-radius:6px;padding:3px 7px;font:inherit;font-weight:600;background:var(--input-bg);color:var(--ink);flex:1;max-width:340px"><span class="mini-acts"><button type="button" class="mini-btn" data-ap-csave="${ci}">💾</button><button type="button" class="mini-btn del" data-ap-cdel="${ci}" ${arr.length?'disabled':''}>×</button></span></h4>${arr.map(n=>{const b=C.base(n);if(!b)return'';return`<div class="base-item"><span>${b.icon?esc(b.icon)+' ':''}<b>№${n}</b> ${esc(b.name)} <small>· ${b.props.length} св. · ${C.list(n).length} зап.</small></span><span class="mini-acts"><button type="button" class="mini-btn" data-bcfg="${n}">⚙️ Свойства</button><button type="button" class="mini-btn" data-b="${n}">↗</button></span></div>`}).join('')}</div>`).join('');
 }else if(appEd.tab=='auto'){
  body=`<div class="bsec"><h4>⚡ Серверные автоматизации (Google Apps Script v4)</h4>
   <div class="hint" style="margin-bottom:8px">Если обновила Code.gs до v4 и включила триггер <code>setupDailyTrigger</code>, Google сам каждое утро в 07:00 создаёт день (№3+№4), задачи из рутин (№2) и ухода (№63), плановые платежи (№56) и шлёт сводку.</div>
   <button class="sm" data-run-srv="1">⚡ Запустить серверные автоправила сейчас</button></div>
  <div class="bsec"><h4><span>🤖 Событийные правила в приложении (${AUTO_RULES.length})</span><button class="sm" id="ar_add">+ Новое правило</button></h4>`
  +AUTO_RULES.map((rl,i)=>{
   const sb=window.SCHEMA[String(rl.b)]||window.SCHEMA['1'];
   const sprops=sb.props.filter(x=>!['formula','rollup','button','created_time','last_edited_time'].includes(x.type));
   return`<div class="tab-ed"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px"><label class="mc" style="margin:0;font-weight:600"><input type="checkbox" class="icb" data-ar-en="${i}" ${rl.enabled?'checked':''}> Вкл</label><input data-ar-k="${i}|name" value="${esc(rl.name||'')}" style="flex:1;padding:3px 7px;border:1px solid var(--line-d);border-radius:6px;background:var(--input-bg);color:var(--ink);font:inherit"><button type="button" class="mini-btn del" data-ar-del="${i}">🗑</button></div>
   <div class="grid3"><div class="f"><label>Когда</label><select data-ar-k="${i}|trigger"><option value="on_change" ${rl.trigger=='on_change'?'selected':''}>Изменилось поле</option><option value="on_create" ${rl.trigger=='on_create'?'selected':''}>Создана запись</option></select></div><div class="f"><label>В базе</label><select data-ar-b="${i}">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(x=>`<option value="${x.num}" ${x.num==rl.b?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div><div class="f"><label>Действие</label><select data-ar-act="${i}"><option value="edit_self" ${rl.action=='edit_self'?'selected':''}>Изменить поле записи</option><option value="create_record" ${rl.action=='create_record'?'selected':''}>Создать запись в базе</option></select></div></div>
   ${rl.trigger=='on_change'?`<div class="grid2"><div class="f"><label>Если поле</label><select data-ar-k="${i}|prop">${sprops.map(p=>`<option ${p.name==rl.prop?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div><div class="f"><label>Стало равно (пусто = любое)</label><input data-ar-k="${i}|val" value="${esc(rl.val||'')}"></div></div>`:''}
   ${rl.action=='edit_self'?`<div class="grid2"><div class="f"><label>Установить поле</label><select data-ar-k="${i}|setProp">${sprops.map(p=>`<option ${p.name==rl.setProp?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div><div class="f"><label>Значение ($TODAY, $NOW или текст)</label><input data-ar-k="${i}|setVal" value="${esc(rl.setVal||'')}"></div></div>`
   :`<div class="grid2"><div class="f"><label>Целевая база</label><select data-ar-k="${i}|targetBase">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(x=>`<option value="${x.num}" ${x.num==rl.targetBase?'selected':''}>№${x.num} ${esc(x.name)}</option>`).join('')}</select></div><div class="f"><label>Поля новой записи (JSON)</label><input data-ar-cv="${i}" value="${esc(JSON.stringify(rl.createVals||{}))}" style="font-family:monospace;font-size:11.8px"></div></div>`}
   <button type="button" class="sm sec" data-ar-save="${i}">💾 Сохранить правило</button></div>`;
  }).join('')+`</div>`;
 }else if(appEd.tab=='sync'){
  body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span class="cnt">Общие блоки: измени один раз — обновится на всех страницах</span><button class="sm" id="sb_add">+ Новый синхроблок</button></div>`
  +Object.values(SYNC_BLOCKS).map(sb=>`<div class="tab-ed"><div class="grid2"><div class="f"><label>Заголовок (ID: ${esc(sb.id)})</label><input data-sb-k="${esc(sb.id)}|title" value="${esc(sb.title||'')}"></div><div class="f"><label>Стиль</label><select data-sb-k="${esc(sb.id)}|style"><option value="brown" ${sb.style=='brown'?'selected':''}>Brown Callout</option><option value="default" ${sb.style!='brown'?'selected':''}>Светлый</option></select></div></div><div class="f"><label>Текст (**жирный**, *курсив*)</label><textarea data-sb-k="${esc(sb.id)}|text">${esc(sb.text||'')}</textarea></div><div style="display:flex;gap:6px"><button class="sm" data-sb-save="${esc(sb.id)}">💾 Сохранить</button>${sb.id!='min_day'?`<button class="sm danger" data-sb-del="${esc(sb.id)}">Удалить</button>`:''}</div></div>`).join('');
 }else if(appEd.tab=='recur'){
  body=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap"><span class="cnt">Универсальные повторяющиеся шаблоны для любой базы (работают в браузере и на сервере Code-v6.4.js)</span><div style="display:flex;gap:6px"><button class="sm sec" id="rc_run_now">⚡ Проверить сейчас</button><button class="sm" id="rc_add">+ Новое правило</button></div></div>`
   +RECUR_RULES.map((ru,i)=>`<div class="tab-ed"><div class="grid3">
    <div class="f"><label>Название (можно {date})</label><input data-rc-k="${i}|title" value="${esc(ru.title||'')}"></div>
    <div class="f"><label>База</label><select data-rc-k="${i}|b">${Object.values(window.SCHEMA).sort((x,y)=>x.num-y.num).map(b=>`<option value="${b.num}" ${b.num==ru.b?'selected':''}>№${b.num} ${esc(b.name)}</option>`).join('')}</select></div>
    <div class="f"><label>Периодичность</label><select data-rc-k="${i}|freq">${[['daily','Ежедневно'],['weekly','По дням недели'],['monthly','Раз в месяц (число)'],['interval','Каждые N дней']].map(([fk,fl])=>`<option value="${fk}" ${ru.freq==fk?'selected':''}>${fl}</option>`).join('')}</select></div>
   </div><div class="grid3">
    <div class="f"><label>${ru.freq=='monthly'?'Число месяца (1–28)':(ru.freq=='interval'?'Интервал (дней)':'Дни недели (через запятую: Пн,Ср,Пт)')}</label><input data-rc-extra="${i}" value="${esc(ru.freq=='monthly'?(ru.dom||1):(ru.freq=='interval'?(ru.interval||7):(ru.days||[]).join(',')))}"></div>
    <div class="f"><label>Статус правила</label><label class="mc" style="margin-top:6px"><input type="checkbox" class="icb" data-rc-act="${i}" ${ru.active?'checked':''}> Активно (посл.: ${esc(ru.lastRun||'—')})</label></div>
    <div style="display:flex;align-items:flex-end;justify-content:flex-end;gap:5px"><button class="sm sec" data-rc-vadd="${i}">+ Поле шаблона</button><button class="sm danger" data-rc-del="${i}">🗑</button></div>
   </div>
   ${(()=>{
    const rProps=(window.SCHEMA[String(ru.b)]&&window.SCHEMA[String(ru.b)].props||[]).filter(p=>p.type!='formula'&&p.type!='rollup'&&p.type!='button'&&p.type!='title');
    const ents=Object.entries(ru.vals||{});
    return ents.length?`<div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--line)">`+ents.map(([vk,vv],vi)=>`<div class="val-row">
     <select data-rc-vk="${i}|${esc(vk)}">${rProps.map(p=>`<option value="${esc(p.name)}" ${p.name==vk?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
     <input data-rc-vv="${i}|${esc(vk)}" value="${esc(typeof vv=='object'&&vv&&vv.s?vv.s:String(vv??''))}" placeholder="Значение или TODAY">
     <button type="button" class="mini-btn del" data-rc-vdel="${i}|${esc(vk)}">×</button>
    </div>`).join('')+`</div>`:'';
   })()}</div>`).join('');
 }
 if(appEd.tab=='priv'){
  const k=Object.assign({kcal:1250,p:90,f:45,c:120},APP_CFG.kbju||{});
  const lp=new Set(APP_CFG.lockedPages||[]);
  body=`<div class="bsec"><h4>🔐 ПИН-код на приватные страницы (B21)</h4>
   <div class="grid2">
    <div class="f"><label>${APP_CFG.pinHash?'Изменить 4-значный ПИН (оставь пустым, чтобы не менять)':'Задать 4-значный ПИН-код'}</label><input type="password" maxlength="4" inputmode="numeric" id="pr_pin" placeholder="••••"></div>
    <div style="display:flex;align-items:flex-end;gap:6px">${APP_CFG.pinHash?`<button class="sm danger" id="pr_pin_clr">🔓 Убрать ПИН-код</button>`:''}</div>
   </div>
   <div class="f"><label>Какие страницы закрыть ПИН-кодом:</label><div class="col-pick">${PAGES.map(p=>`<label><input type="checkbox" class="icb" data-pr-lp="${esc(p.id)}" ${lp.has(p.id)?'checked':''}>${esc(p.icon||'')} ${esc(p.title)}</label>`).join('')}</div></div>
   <div class="f"><label><span>Какие базы данных закрыть ПИН-кодом (защита от прямого входа через 8.2):</span> <button type="button" class="mini-btn" id="pr_lb_sens">⚡ Приватные (Финансы/Здоровье/Док.)</button></label><div class="col-pick" style="max-height:145px;overflow-y:auto">${Object.values(window.SCHEMA).sort((a,b)=>a.num-b.num).map(db=>`<label><input type="checkbox" class="icb" data-pr-lb="${db.num}" ${(APP_CFG.lockedBases||[]).includes(db.num)?'checked':''}>№${db.num} ${esc(db.name)}</label>`).join('')}</div></div>
  </div>
  <div class="bsec"><h4>🥗 Личная дневная норма КБЖУ (B10)</h4>
   <div class="grid2"><div class="f"><label>Калории (ккал)</label><input type="number" id="pr_kcal" value="${k.kcal}"></div><div class="f"><label>Белки (г)</label><input type="number" id="pr_p" value="${k.p}"></div></div>
   <div class="grid2"><div class="f"><label>Жиры (г)</label><input type="number" id="pr_f" value="${k.f}"></div><div class="f"><label>Углеводы (г)</label><input type="number" id="pr_c" value="${k.c}"></div></div>
  </div>
  <div class="bsec"><h4>🕌 Намазы: город или свои координаты (B5)</h4>
   <div class="grid2">
    <div class="f"><label>Город из списка</label><select id="pr_city">${APP_CFG.prayerCity=='__geo__'?'<option value="__geo__" selected>📍 Свои координаты / Геолокация</option>':''}${Object.keys(V6.PRAYER_CITIES).map(c=>`<option value="${esc(c)}" ${(APP_CFG.prayerCity||'Москва')==c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
    <div style="display:flex;align-items:flex-end"><button type="button" class="sm sec" id="pr_geo_detect">📍 Определить по геолокации</button></div>
   </div>
   <div class="grid3">
    <div class="f"><label>Своё название</label><input id="pr_gnm" value="${esc((APP_CFG.prayerGeo&&APP_CFG.prayerGeo.name)||'')}" placeholder="Например: Дом"></div>
    <div class="f"><label>Широта (lat)</label><input type="number" step="0.0001" id="pr_glat" value="${(APP_CFG.prayerGeo&&APP_CFG.prayerGeo.lat)??''}" placeholder="45.0355"></div>
    <div class="f"><label>Долгота (lng)</label><input type="number" step="0.0001" id="pr_glng" value="${(APP_CFG.prayerGeo&&APP_CFG.prayerGeo.lng)??''}" placeholder="38.9753"></div>
   </div>
  </div>
  <div class="bsec"><h4>🌱 Режим интерфейса и уведомления</h4>
   <div style="display:flex;flex-direction:column;gap:8px">
    <label class="mc"><input type="checkbox" class="icb" id="pr_simple" ${APP_CFG.simpleMode?'checked':''}> 🌱 <b>Простой режим</b> — показывать в меню только 6 основных разделов (без перегруза)</label>
    <label class="mc"><input type="checkbox" class="icb" id="pr_bnotif" ${APP_CFG.browserNotif?'checked':''}> 🔔 <b>Уведомления в браузере</b> — напоминать о задачах со временем, пока приложение открыто</label>
   </div>
  </div>
  <button class="sm" id="pr_save">💾 Сохранить настройки приватности и норм</button>`;
 }
 if(appEd.tab=='backup'){
  const ur=userRecords().length,tr=C.listTrashed().length;
  body=`<div class="bsec"><h4>Состояние системы</h4><div style="font-size:13px;line-height:1.8">Активных записей: <b>${ur}</b> · В корзине: <b>${tr}</b><br>Автоправил: <b>${AUTO_RULES.length}</b> · Синхроблоков: <b>${Object.keys(SYNC_BLOCKS).length}</b> · Ожидает отправки: <b>${Object.keys(C.DB.dirty||{}).length}</b></div></div>
  <div class="bsec"><h4>Резервные копии и печать</h4><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="sm" id="exp">⬇ Полный JSON (данные + настройки)</button><button class="sm sec" id="ap_exp_meta">⬇ Только настройки и схема</button><button class="sm sec" data-v6tool="aes_backup">🔐 Зашифр. бэкап (AES)</button><button class="sm sec" id="imp">⬆ Импорт JSON / AES</button><button class="sm sec" data-v6tool="doctor">🩺 Доктор базы</button><button class="sm sec" data-v6tool="audit">📜 Журнал</button><button class="sm sec" id="print_page">🖨 Печать / PDF</button><button class="sm sec" data-v6tool="gcal">📅 Синхр. Google Календарь</button><button class="sm sec" data-v6tool="backup">☁️ Бэкап на Google Диск</button></div></div>
  <div class="bsec"><h4>Сброс оформления и структуры</h4><button class="sm danger" id="ap_reset_meta">↺ Сбросить только настройки (данные сохранятся)</button></div>`;
 }
 $('#amodel_box').innerHTML=`<div class="bm-head"><h2>🛠 Конструктор и настройки Life OS v6.8.0</h2><button class="sm sec" id="ap_close">Закрыть</button></div>
 <div class="bm-tabs">
  <button class="tab ${appEd.tab=='brand'?'on':''}" data-ap-tab="brand">Тема</button>
  <button class="tab ${appEd.tab=='pages'?'on':''}" data-ap-tab="pages">Страницы (${PAGES.length})</button>
  <button class="tab ${appEd.tab=='bases'?'on':''}" data-ap-tab="bases">Базы (${Object.keys(C.S()).length})</button>
  <button class="tab ${appEd.tab=='auto'?'on':''}" data-ap-tab="auto">⚡ Автоматизации</button>
  <button class="tab ${appEd.tab=='sync'?'on':''}" data-ap-tab="sync">🔄 Синхроблоки</button>
  <button class="tab ${appEd.tab=='recur'?'on':''}" data-ap-tab="recur">🔁 Повторы</button>
  <button class="tab ${appEd.tab=='priv'?'on':''}" data-ap-tab="priv">🔐 ПИН и нормы</button>
  <button class="tab ${appEd.tab=='backup'?'on':''}" data-ap-tab="backup">Бэкап / PDF</button>
 </div>
 <div class="bm-body">${body}</div>
 <div class="bm-foot"><span class="cnt">Все настройки и правила синхронизируются с Google Таблицей</span><button class="sm" id="ap_close2">Готово</button></div>`;
}

// === MODAL 4: TRASH BIN ===
function openTrash(){
 const items=C.listTrashed();
 $('#trash_box').innerHTML=`<div class="bm-head"><h2>🗑 Корзина (${items.length})</h2><button class="sm sec" id="tr_close">Закрыть</button></div>
 <div class="bm-body">${items.length?items.map(r=>{const b=C.base(r.b);return`<div class="base-item"><span><b>${esc(title(r))}</b> <small>· №${r.b} ${esc(b?b.name:'')} · удалено ${dstr(new Date(r.v._trashed))}</small></span><span class="mini-acts"><button class="mini-btn pri" data-tr-res="${r.id}">Восстановить</button><button class="mini-btn del" data-tr-del="${r.id}">Навсегда</button></span></div>`}).join(''):'<div class="empty-box">Корзина пуста</div>'}</div>
 <div class="bm-foot"><button class="sm sec" data-v6tool="audit">📜 Журнал изменений и удалений</button>${items.length?'<button class="sm danger" id="tr_empty">Очистить корзину</button>':''}</div>`;
 $('#trashmodal').className='modal on';
}

// === MODAL 5: CSV IMPORT ===
let csvState={b:1,rows:[],headers:[],map:[]};
function openCsvModal(bnum){
 csvState={b:bnum,rows:[],headers:[],map:[]};
 renderCsvModal();$('#csvmodal').className='modal on';
}
function renderCsvModal(){
 const b=C.base(csvState.b),props=b?b.props.filter(p=>!['formula','rollup','button','created_time','last_edited_time'].includes(p.type)):[];
 let body=`<div class="f"><label>Выбери CSV-файл (запятая или точка с запятой, UTF-8)</label><input type="file" id="csv_file" accept=".csv,text/csv"></div>`;
 if(csvState.headers.length){
  body+=`<div class="bsec"><h4>Сопоставление столбцов (строк к импорту: ${csvState.rows.length})</h4>`
   +csvState.headers.map((h,i)=>`<div class="val-row"><b style="width:180px;overflow:hidden;text-overflow:ellipsis">${esc(h)}</b><span>→</span><select data-csv-m="${i}"><option value="">— пропустить —</option>${props.map(p=>`<option value="${esc(p.name)}" ${csvState.map[i]==p.name?'selected':''}>${esc(p.name)} (${p.type})</option>`).join('')}</select></div>`).join('')
   +`</div><button class="sm" id="csv_run">✅ Импортировать ${csvState.rows.length} строк в №${csvState.b}</button>`;
 }
 $('#csv_box').innerHTML=`<div class="bm-head"><h2>⬆ Импорт CSV в №${csvState.b} ${esc(b?b.name:'')}</h2><button class="sm sec" id="csv_close">Закрыть</button></div><div class="bm-body">${body}</div>`;
}

async function createNewDatabase(){
 const name=await PRO.UIDialog.prompt('Введи название новой базы:',{title:'➕ Новая база данных',okText:'Далее'});if(!name||!name.trim())return;
 const icon=(await PRO.UIDialog.prompt('Смайлик для базы:',{title:'Иконка базы',defaultValue:'📋',okText:'Далее'}))||'';
 const nums=Object.keys(window.SCHEMA).map(Number),nextNum=Math.max(68,...nums.map(x=>x+1));
 const addStarter=await PRO.UIDialog.confirm('Добавить сразу стандартные свойства «Статус», «Дата» и «Заметка»?',{title:'Стартовые поля',okText:'Да, добавить',cancelText:'Только Название'});
 const props=[{n:1,name:'Название',type:'title',vis:'Pinned'}];
 if(addStarter){
  props.push({n:2,name:'Статус',type:'status',vis:'Pinned',opts:{status:{to_do:[['Не начато','gray']],in_progress:[['В работе','blue']],complete:[['Готово','green']]},default:'Не начато'}});
  props.push({n:3,name:'Дата',type:'date',vis:'Pinned',time:false});
  props.push({n:4,name:'Заметка',type:'text',vis:'Show',note:''});
 }
 window.SCHEMA[String(nextNum)]={num:nextNum,name:name.trim(),icon:icon.trim(),desc:'',props,templates:[]};
 if(!APP_CFG.contours)APP_CFG.contours=clone(CONT);
 if(!APP_CFG.contours.length)APP_CFG.contours.push(['Пользовательские базы',[]]);
 APP_CFG.contours[APP_CFG.contours.length-1][1].push(nextNum);
 saveBaseMeta(nextNum);saveAppMeta();applyMeta();toast('Создана база №'+nextNum,'ok');openBaseBuilder(nextNum,'props');all();
}
async function createNewPage(){
 const t=await PRO.UIDialog.prompt('Введи название новой страницы:',{title:'➕ Новая страница',okText:'Далее'});if(!t||!t.trim())return;
 const ico=(await PRO.UIDialog.prompt('Смайлик для страницы:',{title:'Иконка страницы',defaultValue:'✨',okText:'Создать'}))||'✨',id='U'+Date.now().toString(36).slice(-5);
 window.PAGES.push({id,icon:ico.trim(),title:t.trim(),sub:'',parent:'',level:0,ayat:'',mot:'',links:['P0'],btns:[],blocks:[{type:'html',title:'Описание',text:'Нажми «✏️ Настроить страницу», чтобы добавить виды, диаграммы и текст.',style:'default'}]});
 APP_CFG.pageOrder=window.PAGES.map(x=>x.id);savePageMeta(id);saveAppMeta();applyMeta();toast('Создана страница '+ico+' '+t.trim(),'ok');st.view='page';st.page=id;openPageBuilder(id,'head');all();
}

function openQuickFind(){$('#qfmodal').className='modal on';const inp=$('#qf_inp');inp.value='';renderQF('');setTimeout(()=>inp.focus(),20)}
let qfFilter='all';
function _getQFHist(){try{return JSON.parse(localStorage.getItem('lifeos_qf_hist')||'[]');}catch(e){return[];}}
function _addQFHist(q){q=(q||'').trim();if(q.length<2)return;let a=_getQFHist().filter(x=>x!==q);a.unshift(q);if(a.length>10)a.length=10;try{localStorage.setItem('lifeos_qf_hist',JSON.stringify(a));}catch(e){}}
function _getRecents(){try{return JSON.parse(localStorage.getItem('lifeos_recent_recs')||'[]');}catch(e){return[];}}
function _addRecentRec(id){if(!id)return;let a=_getRecents().filter(x=>x!==id);a.unshift(id);if(a.length>12)a.length=12;try{localStorage.setItem('lifeos_recent_recs',JSON.stringify(a));}catch(e){}}
function _fuzzyMatch(text,q){
 if(!q)return true;
 const t=String(text||'').toLowerCase();
 if(t.includes(q))return true;
 const toks=q.split(/\s+/).filter(Boolean);
 if(toks.length>1&&toks.every(tk=>t.includes(tk)))return true;
 if(q.length>=4){
  let qi=0;
  for(let i=0;i<t.length&&qi<q.length;i++){if(t[i]===q[qi])qi++;}
  if(qi>=q.length-1)return true;
 }
 return false;
}
function _hl(txt,q){
 const s=esc(txt||'');if(!q||q.length<2)return s;
 try{const re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');return s.replace(re,'<mark class="hl">$1</mark>');}catch(e){return s;}
}
const QF_CMDS=[
 {id:'quick_add',ico:'➕',name:'Быстрый ввод (Задача / Входящие / Расход)',run:()=>V6T.openQuickCaptureModal(V6API,'inbox')},
 {id:'planner',ico:'🧭',name:'Умный планировщик дня (Mixed)',run:()=>PRO.openSmartPlannerModal(V6API)},
 {id:'notifs',ico:'🔔',name:'Центр уведомлений',run:()=>PRO.openNotifCenterModal(V6API)},
 {id:'appearance',ico:'🎨',name:'Внешний вид (Студия предпросмотра)',run:()=>V64.openAppearanceStudio(V6API)},
 {id:'audit',ico:'📜',name:'Журнал изменений и удалений',run:()=>V64.openAuditLogModal(V6API)},
 {id:'doctor',ico:'🩺',name:'Доктор базы (целостность и дубли)',run:()=>V64.openDbDoctorModal(V6API)},
 {id:'health',ico:'🛡',name:'Центр диагностики системы',run:()=>PRO.openSystemHealthModal(V6API)},
 {id:'conflicts',ico:'⚠️',name:'Конфликты синхронизации',run:()=>PRO.openConflictModal(V6API)},
 {id:'reconcile',ico:'⚖️',name:'Сверка баланса счетов',run:()=>V64.openReconcileModal(V6API)},
 {id:'media',ico:'🖼',name:'Медиатека Google Drive (обложки и фото)',run:()=>MEDIA_LIB.openMediaLibraryModal(V6API)},
 {id:'ai',ico:'✨',name:'ИИ-ассистент Gemini (создание и поиск записей)',run:()=>AI_ASSISTANT.openAIDrawer(V6API)},
 {id:'drive_bkp',ico:'☁️',name:'Бэкап JSON на Google Диск (Life OS / Backups)',run:()=>AI_ASSISTANT.backupToGoogleDrive(V6API)},
 {id:'notion',ico:'📥',name:'Импорт из Notion (CSV / Markdown)',run:()=>MEDIA_LIB.openNotionImportModal(V6API)},
 {id:'missed',ico:'🔁',name:'Пропущенные регулярные события',run:()=>PRO.openMissedRecurModal(V6API)},
 {id:'sync',ico:'☁️',name:'Синхронизировать с Google сейчас',run:()=>syncNow(false,false)}
];
function renderQF(q){
 q=(q||'').trim().toLowerCase();
 let h=`<div class="tabs" style="margin:2px 0 6px">${[['all','Всё'],['cmd','Команды'],['page','Страницы'],['base','Базы'],['rec','Записи']].map(([k,l])=>`<button type="button" class="tab ${qfFilter==k?'on':''}" data-qf-flt="${k}">${l}</button>`).join('')}</div>`;
 if(!q&&qfFilter=='all'){
  const qh=_getQFHist();
  if(qh.length)h+=`<div class="qf-grp">История поиска</div><div style="display:flex;gap:4px;flex-wrap:wrap;padding:2px 4px 6px">${qh.map(x=>`<button type="button" class="mini-btn" data-qf-hist="${esc(x)}">🔎 ${esc(x)}</button>`).join('')}</div>`;
  const rids=_getRecents().map(id=>C.DB.rec[id]).filter(r=>r&&r.b>0&&!(r.v&&r.v._trashed)&&PRO.ACCESS.canAccessRecord(r,APP_CFG,st)).slice(0,6);
  if(rids.length)h+=`<div class="qf-grp">🕘 Недавние объекты</div>`+rids.map(r=>`<div class="qf-item" data-qf-rec="${r.id}"><span>${esc(title(r))}</span><small>№${r.b} ${esc(C.base(r.b)?C.base(r.b).name:'')}</small></div>`).join('');
 }
 if(qfFilter=='all'||qfFilter=='cmd'){
  const mc=QF_CMDS.filter(c=>!q||_fuzzyMatch(c.name,q)).slice(0,q?10:4);
  if(mc.length)h+=`<div class="qf-grp">Команды</div>`+mc.map(c=>`<div class="qf-item" data-qf-cmd="${c.id}"><span>${c.ico} ${_hl(c.name,q)}</span><small>команда</small></div>`).join('');
 }
 if(qfFilter=='all'||qfFilter=='page'){
  const mp=PAGES.filter(p=>!p.archived&&PRO.ACCESS.canAccessPage(p.id,APP_CFG,st)&&(!q||_fuzzyMatch(p.title+' '+(p.sub||''),q))).slice(0,12);
  if(mp.length)h+=`<div class="qf-grp">Страницы</div>`+mp.map(p=>`<div class="qf-item" data-qf-page="${esc(p.id)}"><span>${esc(p.icon||'')} ${_hl(p.title,q)}</span><small>${esc(p.id)}</small></div>`).join('');
 }
 if(qfFilter=='all'||qfFilter=='base'){
  const mb=Object.values(C.S()).filter(b=>!q||_fuzzyMatch(b.num+' '+b.name+' '+(b.desc||''),q)).slice(0,q?15:6);
  if(mb.length)h+=`<div class="qf-grp">Базы (${Object.keys(C.S()).length})</div>`+mb.map(b=>{
   const ok=PRO.ACCESS.canAccessBase(b.num,APP_CFG,st);
   return`<div class="qf-item" data-qf-base="${b.num}"><span>${b.icon?esc(b.icon)+' ':''}№${b.num} ${_hl(b.name,q)}${ok?'':' 🔐'}</span><small>${ok?(C.list(b.num).length+' зап.'):'ПИН'}</small></div>`;
  }).join('');
 }
 if(qfFilter=='all'||qfFilter=='rec'){
  const mr=q?searchRecordsAdvanced(q,{canSee:r=>PRO.ACCESS.canAccessRecord(r,APP_CFG,st),limit:40}):userRecords().filter(r=>PRO.ACCESS.canAccessRecord(r,APP_CFG,st)).sort((a,b)=>b.e-a.e).slice(0,15);
  if(mr.length)h+=`<div class="qf-grp">Записи (${mr.length})</div>`+mr.map(r=>{
   let snip='';
   if(q&&typeof r.v._body=='string'&&r.v._body.toLowerCase().includes(q)){
    const idx=r.v._body.toLowerCase().indexOf(q);
    snip=' — '+r.v._body.slice(Math.max(0,idx-18),idx+42).replace(/\n/g,' ');
   }
   return`<div class="qf-item" data-qf-rec="${r.id}"><span>${_hl(title(r),q)}${snip?`<small style="opacity:.75">${_hl(snip,q)}</small>`:''}</span><small>№${r.b} ${esc(C.base(r.b)?C.base(r.b).name:'')}</small></div>`;
  }).join('');
 }
 if(!q&&window.LIFEOS_EXT_DASH){
  const rps=LIFEOS_EXT_DASH.getRecentPages().map(pid=>P_MAP[pid]).filter(Boolean).slice(0,5);
  if(rps.length)h=`<div class="qf-grp">🕘 Недавние страницы</div>`+rps.map(p=>`<div class="qf-item" data-qf-page="${esc(p.id)}"><span>${esc(p.icon||'')} ${esc(p.title)}</span><small>${esc(p.id)}</small></div>`).join('')+h;
 }
 if(q&&window.LIFEOS_EXT_DASH){
  const fh=LIFEOS_EXT_DASH.searchFilesAndExternal(C,q);
  if(fh.length)h+=`<div class="qf-grp">📎 Файлы и внешние ссылки (${fh.length})</div>`+fh.map(f=>`<div class="qf-item" data-qf-rec="${f.recId}"><span>📎 ${esc(f.prop)}: ${_hl(f.val,q)}</span><small>№${f.b}</small></div>`).join('');
  h+=`<div class="qf-grp">✨ ИИ-поиск</div><div class="qf-item" data-qf-ai="${esc(q)}"><span>✨ Спросить Gemini AI про «${esc(q)}»</span><small>AI</small></div>`;
 }
 $('#qf_list').innerHTML=h||'<div class="empty-box">Ничего не найдено</div>';
}

// === UNIFIED CLICK HANDLER ===
document.addEventListener('click',e=>{
 const t=e.target;let x;
 if(x=t.closest('[data-eval]')){const bar=x.closest('[data-epick]'),inp=bar&&document.getElementById(bar.dataset.epick);PRO.trackRecentEmoji(x.dataset.eval);if(inp){inp.value=x.dataset.eval;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));}return}
 if(t.classList.contains('modal')){if(t.id=='v6modal'){V6T.closeToolBox();return}if(t.id=='pmodal'&&pgEd.id&&P_MAP[pgEd.id]){savePageMeta(pgEd.id);applyMeta();t.className='modal';if($('#amodel').classList.contains('on'))renderAppBuilder();all();return}t.className='modal';return}
 if(t.id=='panel-ov'){st.open=null;panel();return}

 // Top / Sidebar quick actions
 if(t.id=='mopen'){st.sideOpen=true;side();return}
 if(t.id=='mclose'||t.id=='side-ov'){st.sideOpen=false;side();return}
 if(t.id=='dark_tog'){
  const goDark=!APP_CFG.darkMode;
  APP_CFG.darkMode=goDark;
  APP_CFG.ui=APP_CFG.ui||clone(V64.DEFAULT_UI_STYLE);
  APP_CFG.ui.themeMode=goDark?'dark':'light';
  saveAppMeta();applyTheme();side();save();return;
 }
 if(t.id=='undo_btn'){const l=C.undo();if(l){applyMeta();toast('↩ Отменено: '+l,'ok');all()}return}
 if(t.id=='redo_btn'){const l=C.redo();if(l){applyMeta();toast('↪ Повторено','ok');all()}return}
 if(t.id=='open_trash'){openTrash();return}
 if(t.id=='tr_close'){$('#trashmodal').className='modal';return}
 if(x=t.closest('[data-tr-res]')){C.restore(x.dataset.trRes);toast('Запись восстановлена','ok');openTrash();all();return}
 if(x=t.closest('[data-tr-del]')){const did=x.dataset.trDel;(async()=>{if(await PRO.UIDialog.confirm('Удалить эту запись навсегда?',{title:'⛔ Удаление навсегда',okText:'Удалить',danger:true})){C.del(did);openTrash();all();}})();return}
 if(t.id=='tr_empty'){
  const trList=C.listTrashed();if(!trList.length)return;
  (async()=>{
   if(trList.length>5){
    const chk=await PRO.UIDialog.prompt('В корзине '+trList.length+' записей. Введи '+trList.length+' для окончательной очистки:',{title:'🛡 Очистка корзины',okText:'Очистить навсегда',danger:true});
    if(String(chk||'').trim()!==String(trList.length)){toast('Очистка корзины отменена','ok');return;}
   }else{
    const ok=await PRO.UIDialog.confirm('Очистить всю корзину навсегда ('+trList.length+' шт.)?',{title:'Очистка корзины',okText:'Очистить',danger:true});
    if(!ok)return;
   }
   C.snap('Очистка корзины ('+trList.length+' зап.)');
   trList.forEach(r=>C.del(r.id,{noSnap:true}));openTrash();all();toast('Корзина очищена (след сохранён в Журнале 📜)','ok');
  })();return;
 }
 if(x=t.closest('[data-fav]')){
  const pid=x.dataset.fav,s=new Set(APP_CFG.favorites||[]);
  s.has(pid)?s.delete(pid):s.add(pid);APP_CFG.favorites=[...s];saveAppMeta();all();return;
 }

 // Quick Find
 if(t.id=='qf_open'){openQuickFind();return}
 if(t.id=='qf_close'){$('#qfmodal').className='modal';return}
 if(x=t.closest('[data-qf-page]')){$('#qfmodal').className='modal';st.view='page';st.page=x.dataset.qfPage;st.open=null;st.sideOpen=false;all();return}
 if(x=t.closest('[data-qf-base]')){$('#qfmodal').className='modal';st.view='base';st.b=+x.dataset.qfBase;st.open=null;st.blimit=50;st.q='';st.bulkSel={};st.sideOpen=false;all();return}
 if(t.id=='nav_back'&&window.LIFEOS_EXT_DASH){const NH=LIFEOS_EXT_DASH.NavHistory,it=NH.back();if(it){NH.mute=true;st.view=it.view;st.page=it.page;st.b=it.b;st.open=null;all();NH.mute=false;}return}
 if(t.id=='nav_fwd'&&window.LIFEOS_EXT_DASH){const NH=LIFEOS_EXT_DASH.NavHistory,it=NH.forward();if(it){NH.mute=true;st.view=it.view;st.page=it.page;st.b=it.b;st.open=null;all();NH.mute=false;}return}
 if(x=t.closest('[data-chart-exp]')){e.stopPropagation();const cb=x.closest('.chart-box');if(window.LIFEOS_EXT_DASH){if(x.dataset.chartExp==='png')LIFEOS_EXT_DASH.exportChartPng(cb,'chart.png',toast);else LIFEOS_EXT_DASH.exportChartSvg(cb,'chart.svg');}return}
 if(x=t.closest('[data-chart-drill]')){e.stopPropagation();const[bn,pn,gv]=x.dataset.chartDrill.split('|');if(window.LIFEOS_EXT_DASH)LIFEOS_EXT_DASH.openChartDrillModal(+bn,pn,gv,{C,LF,title,openRec:(id)=>{st.open=id;panel();}});return}
 if(x=t.closest('[data-qf-ai]')){$('#qfmodal').className='modal';if(window.AI_ASSISTANT){AI_ASSISTANT.openAIDrawer(V6API);setTimeout(()=>{const inp=document.getElementById('ai_inp');if(inp){inp.value=x.dataset.qfAi;inp.focus();}},80);}return}
 if(x=t.closest('[data-qf-rec]')){$('#qfmodal').className='modal';st.open=x.dataset.qfRec;st.sideOpen=false;panel();return}
 if(x=t.closest('[data-chev]')){e.stopPropagation();st.expGrp[x.dataset.chev]=!st.expGrp[x.dataset.chev];side();return}
 if(x=t.closest('[data-chk]')){e.stopPropagation();return}

 // Live View Toolbar & Timeline controls
 if(x=t.closest('[data-vbar]')){const k=x.dataset.vbar;st.vbarOpen[k]=!st.vbarOpen[k];refreshMain();return}
 if(x=t.closest('[data-vclr]')){const k=x.dataset.vclr;delete st.vSearch[k];delete st.vFilter[k];refreshMain();return}
 if(t.id=='tl_prev'){st.tlOff--;refreshMain();return}
 if(t.id=='tl_next'){st.tlOff++;refreshMain();return}
 if(t.id=='tl_today'){st.tlOff=0;refreshMain();return}

 // Bulk Actions
 if(t.id=='bulk_move'&&window.LIFEOS_EXT_DB){const ids=Object.keys(st.bulkSel).filter(id=>st.bulkSel[id]);if(ids.length)LIFEOS_EXT_DB.openBulkMoveModal(st.b,ids,{C,save,all,toast});return}
 if(t.id=='bulk_clr'){st.bulkSel={};renderBase();return}
 if(t.id=='bulk_today'){
  const iso=todayISO();let cnt=0;
  Object.keys(st.bulkSel).filter(id=>st.bulkSel[id]).forEach(id=>{const r=C.DB.rec[id];if(r&&r.b==st.b){C.setv(r,'Дата',{s:iso,e:null},{noSnap:true});cnt++}});
  st.bulkSel={};toast('Обновлено дат: '+cnt,'ok');all();return;
 }
 if(t.id=='bulk_apply'){
  const val=$('#bulk_val').value,pn=t.dataset.bp;if(!val)return;let cnt=0;
  Object.keys(st.bulkSel).filter(id=>st.bulkSel[id]).forEach(id=>{const r=C.DB.rec[id];if(r&&r.b==st.b){C.setv(r,pn,val,{noSnap:true});cnt++}});
  st.bulkSel={};toast('Обновлено записей: '+cnt,'ok');all();return;
 }
 if(t.id=='bulk_trash'){
  const ids=Object.keys(st.bulkSel).filter(id=>st.bulkSel[id]);if(!ids.length)return;
  (async()=>{
   if(ids.length>5){
    const chk=await PRO.UIDialog.prompt('Введи число '+ids.length+', чтобы подтвердить перенос записей в корзину:',{title:'🛡 Защита от массового удаления',okText:'В корзину',danger:true});
    if(String(chk||'').trim()!==String(ids.length)){toast('Массовое удаление отменено','ok');return;}
   }else{
    const ok=await PRO.UIDialog.confirm('Переместить '+ids.length+' записей в корзину?',{title:'В корзину',okText:'Переместить',danger:true});
    if(!ok)return;
   }
   C.snap('Массовое удаление ('+ids.length+' зап.)');
   ids.forEach(id=>C.trash(id,{noSnap:true}));st.bulkSel={};toast('Перемещено в корзину: '+ids.length+' (можно вернуть ↩)','ok');all();
  })();return;
 }

 // CSV Import
 if(t.id=='csv_imp'){openCsvModal(st.b);return}
 if(t.id=='csv_close'){$('#csvmodal').className='modal';return}
 if(t.id=='csv_run'){
  let cnt=0;
  csvState.rows.forEach(row=>{
   const vals={};
   csvState.map.forEach((pn,ci)=>{
    if(!pn)return;const raw=(row[ci]||'').trim();if(raw==='')return;
    const p=C.pdef(csvState.b,pn);if(!p)return;
    if(p.type=='number')vals[pn]=parseFloat(raw.replace(/\s+/g,'').replace(',','.'))||0;
    else if(p.type=='checkbox')vals[pn]=/^(1|true|да|✓|yes)$/i.test(raw);
    else if(p.type=='multi_select')vals[pn]=raw.split(',').map(s=>s.trim()).filter(Boolean);
    else if(p.type=='date'){const m=/^(\d{2})\.(\d{2})\.(\d{4})/.exec(raw);vals[pn]={s:m?(m[3]+'-'+m[2]+'-'+m[1]):raw.slice(0,10),e:null}}
    else vals[pn]=raw;
   });
   if(Object.keys(vals).length){C.create(csvState.b,vals,{noSnap:true,silent:true});cnt++}
  });
  $('#csvmodal').className='modal';toast('Импортировано строк: '+cnt,'ok');all();return;
 }

 // File Upload Trigger
 if(x=t.closest('[data-upfile]')){pendingUpload=x.dataset.upfile;$('#up_file').click();return}

 // Record Peek modes & Rich Body toolbar
 if(x=t.closest('[data-peek]')){st.peekMode=x.dataset.peek;panel();return}
 if(x=t.closest('[data-bmode-t]')){st.bodyMode=x.dataset.bmodeT;if(x.dataset.bmodeT=='blocks'&&window.LIFEOS_EDITOR)LIFEOS_EDITOR.resetCache();panel();return}
 if(x=t.closest('[data-rb-ins]')){
  const ta=$('#rb_ta'),r=C.DB.rec[st.open];if(!ta||!r)return;
  const pos=ta.selectionStart||ta.value.length,ins=x.dataset.rbIns;
  ta.value=ta.value.slice(0,pos)+ins+ta.value.slice(pos);C.setv(r,'_body',ta.value);ta.focus();ta.setSelectionRange(pos+ins.length,pos+ins.length);save();return;
 }
 if(t.id=='rb_mention'){
  const ta=$('#rb_ta'),r=C.DB.rec[st.open];if(!ta||!r)return;
  const pos=ta.selectionStart||ta.value.length;ta.value=ta.value.slice(0,pos)+'@'+ta.value.slice(pos);C.setv(r,'_body',ta.value);ta.focus();ta.setSelectionRange(pos+1,pos+1);updateBodyPopover(ta);return;
 }
 if(x=t.closest('[data-rb-val]')){
  let delLen=+x.dataset.rbLen,ins=x.dataset.rbVal,ta=$('#rb_ta'),r=C.DB.rec[st.open];if(!ta||!r)return;
  if(ins==='__CREATE_SUBPAGE__'){
   (async()=>{
    const nm=await PRO.UIDialog.prompt('Название новой дочерней страницы:',{title:'📄 Дочерняя страница',okText:'Создать'});
    if(!nm||!nm.trim()){$('#rb_pop_wrap').innerHTML='';return;}
    const parId=(st.view=='page'&&P_MAP[st.page])?st.page:'P0';
    const np=createSubpageQuick(nm.trim(),parId);
    const pos=ta.selectionStart,start=Math.max(0,pos-(+delLen));
    ta.value=ta.value.slice(0,start)+'[[page:'+np.id+']] '+ta.value.slice(pos);
    C.setv(r,'_body',ta.value);$('#rb_pop_wrap').innerHTML='';renderMainOnly(false);
   })();return;
  }
  const pos=ta.selectionStart,start=Math.max(0,pos-(+delLen));
  ta.value=ta.value.slice(0,start)+ins+ta.value.slice(pos);C.setv(r,'_body',ta.value);
  $('#rb_pop_wrap').innerHTML='';ta.focus();ta.setSelectionRange(start+ins.length,start+ins.length);save();return;
 }

 // Builders open
 if(t.id=='open_app_cfg'){openAppBuilder('brand');return}
 if(t.id=='ext_db_ai'&&window.LIFEOS_EXT_DBP){LIFEOS_EXT_DBP.openCreateDbAiModal({st,saveBaseMeta,applyMeta,all,save,toast});return}
 if(t.id=='ext_db_layout'&&window.LIFEOS_EXT_DBP){LIFEOS_EXT_DBP.openDbLayoutModal(st.b,{saveBaseMeta,applyMeta,all,toast});return}
 if(t.id=='ext_nfilter'&&window.LIFEOS_EXT_DB){st.baseNestedFilter=st.baseNestedFilter||{};LIFEOS_EXT_DB.openNestedFilterModal(st.b,st.baseNestedFilter[st.b],(nf)=>{st.baseNestedFilter[st.b]=nf;renderBase();},{C,toast});return}
 if(t.id=='rec_copy_lnk'&&st.open&&window.LIFEOS_EXT_DBP){LIFEOS_EXT_DBP.copyRecordLink(st.open,toast);return}
 if(t.id=='rec_rel_chain'&&st.open&&window.LIFEOS_EXT_DBP){LIFEOS_EXT_DBP.openRelationGraphModal(st.open,{C,title,openRec:(id)=>{st.open=id;panel();}});return}
 if(t.id=='ext_toc'&&window.LIFEOS_EXT_EDITOR){LIFEOS_EXT_EDITOR.openTocModal(document.getElementById('main')||document.body);return}
 if(t.id=='ext_pghist'&&window.LIFEOS_EXT_EDITOR){LIFEOS_EXT_EDITOR.openPageHistoryModal(st.page,{P_MAP,savePageMeta,applyMeta,all,toast});return}
 if(t.id=='ext_pgtrash'&&window.LIFEOS_EXT_EDITOR){LIFEOS_EXT_EDITOR.openPageTrashModal({P_MAP,savePageMeta,applyMeta,all,toast});return}
 if(t.id=='ext_struct'&&window.LIFEOS_EXT_STRUCT){LIFEOS_EXT_STRUCT.openStructuringModal(st.page,{P_MAP,savePageMeta,applyMeta,all,toast});return}
 if(t.id=='ext_ai_studio'&&window.LIFEOS_EXT_AI){LIFEOS_EXT_AI.openAiStudioModal({C,st,title,openRec:(id)=>{st.open=id;panel();},saveBaseMeta,applyMeta,save,all,toast});return}
 if(t.id=='ext_io_hub'&&window.LIFEOS_EXT_IO){LIFEOS_EXT_IO.openIoIntegrationsModal({C,st,P_MAP,savePageMeta,applyMeta,save,all,toast});return}
 if(t.id=='ext_ui_sec'&&window.LIFEOS_EXT_SEC){LIFEOS_EXT_SEC.openPrefsSecurityModal({st,P_MAP,all,toast});return}
 if(t.id=='new_base_btn'){createNewDatabase();return}
 if(t.closest('[data-run-srv]')){runServerDailyNow();return}
 if(t.id=='print_page'){$('#amodel').className='modal';setTimeout(()=>window.print(),150);return}
 if(x=t.closest('[data-bcfg]')){e.stopPropagation();openBaseBuilder(+x.dataset.bcfg,'props');return}
 if(x=t.closest('[data-pedit]')){openPageBuilder(x.dataset.pedit,'head');return}
 if(x=t.closest('[data-sync-ed]')){openAppBuilder('sync');return}

 // Database Builder
 if(t.id=='bb_close'){$('#bmodal').className='modal';if($('#amodel').classList.contains('on'))renderAppBuilder();return}
 if(t.id=='bb_open_db'){$('#bmodal').className='modal';$('#amodel').className='modal';st.view='base';st.b=dbEd.num;st.open=null;st.blimit=50;st.q='';st.bulkSel={};all();return}
 if(x=t.closest('[data-bb-tab]')){dbEd.tab=x.dataset.bbTab;dbEd.propDraft=null;renderBaseBuilder();return}
 if(t.id=='bb_add_prop'){dbEd.propIdx=-1;dbEd.propDraft={name:'',type:'text',vis:'Show',note:'',opts:[{name:'Вариант 1',color:'gray'}]};renderBaseBuilder();return}
 if(x=t.closest('[data-bb-pedit]')){
  const idx=+x.dataset.bbPedit,draft=clone(window.SCHEMA[String(dbEd.num)].props[idx]);
  // Track original option names for safe rename migration!
  if(Array.isArray(draft.opts))draft.opts.forEach(o=>o._orig=o.name);
  if(draft.type=='status'&&draft.opts&&draft.opts.status)Object.values(draft.opts.status).flat().forEach(it=>{it[2]=it[0]});
  dbEd.propIdx=idx;dbEd.propDraft=draft;renderBaseBuilder();return;
 }
 if(x=t.closest('[data-bb-pmove]')){const[i,d]=x.dataset.bbPmove.split('|').map(Number),b=window.SCHEMA[String(dbEd.num)],j=i+d;if(j>=0&&j<b.props.length){[b.props[i],b.props[j]]=[b.props[j],b.props[i]];b.props.forEach((pr,k)=>pr.n=k+1);saveBaseMeta(dbEd.num);applyMeta();renderBaseBuilder();all()}return}
 if(x=t.closest('[data-bb-pdel]')){const idx=+x.dataset.bbPdel,b=window.SCHEMA[String(dbEd.num)],p=b.props[idx];if(!p||p.type=='title')return;(async()=>{if(!(await PRO.UIDialog.confirm(`Удалить свойство «${p.name}»?`,{title:'Удаление свойства',okText:'Удалить',danger:true})))return;if(p.type=='relation'&&p.target){const tb=window.SCHEMA[String(p.target)];if(tb){tb.props=tb.props.filter(y=>!(y.type=='relation'&&Number(y.target)==b.num&&y.name==p.rev));saveBaseMeta(tb.num)}}b.props.splice(idx,1);b.props.forEach((pr,k)=>pr.n=k+1);saveBaseMeta(b.num);applyMeta();toast('Свойство удалено','ok');renderBaseBuilder();all();})();return}
 if(t.id=='pd_cancel'){dbEd.propDraft=null;dbEd.propIdx=null;renderBaseBuilder();return}
 if(t.id=='pd_add_opt'){dbEd.propDraft.opts=dbEd.propDraft.opts||[];dbEd.propDraft.opts.push({name:'',color:'gray'});renderBaseBuilder();return}
 if(x=t.closest('[data-pd-optmv]')){const[i,d]=x.dataset.pdOptmv.split('|').map(Number),o=dbEd.propDraft.opts,j=i+d;if(j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];renderBaseBuilder()}return}
 if(x=t.closest('[data-pd-optdel]')){dbEd.propDraft.opts.splice(+x.dataset.pdOptdel,1);renderBaseBuilder();return}
 if(x=t.closest('[data-pd-stadd]')){dbEd.propDraft.opts.status[x.dataset.pdStadd].push(['Новый','gray']);renderBaseBuilder();return}
 if(x=t.closest('[data-pd-stdel]')){const[g,i]=x.dataset.pdStdel.split('|');dbEd.propDraft.opts.status[g].splice(+i,1);renderBaseBuilder();return}
 if(x=t.closest('[data-pd-ins]')){const ta=$('#pd_fsrc');if(ta){const pos=ta.selectionStart||ta.value.length;ta.value=ta.value.slice(0,pos)+x.dataset.pdIns+ta.value.slice(pos);dbEd.propDraft.src=ta.value;ta.focus()}return}
 if(t.id=='pd_fpre'&&window.LIFEOS_EXT_FORMULAS){LIFEOS_EXT_FORMULAS.openFormulaPresetsModal(src=>{const ta=$('#pd_fsrc');if(ta){ta.value=src;dbEd.propDraft.src=src;ta.focus();}});return}
 if(t.id=='pd_ftest'){const src=$('#pd_fsrc').value,resEl=$('#pd_fres');const diag=(window.LIFEOS_EXT_DB&&LIFEOS_EXT_DB.diagnoseFormula)?LIFEOS_EXT_DB.diagnoseFormula(LF,src):{ok:true,warnings:[]};try{LF.parse(src);const sample=C.list(dbEd.num)[0];const out=sample?LF.fmt(LF.evaluate(src,n=>C.get(sample,n),{})):'синтаксис ОК';const warn=diag.warnings&&diag.warnings.length?' · ⚠ '+diag.warnings.join('; '):'';resEl.innerHTML=`<span class="sub-ok">✔ ${esc(out||'пусто')}${esc(warn)}</span>`}catch(err){resEl.innerHTML=`<span class="sub-err">⚠ ${esc(err.message)}</span>`}return}
 if(t.id=='pd_b_cradd'){const sp=dbEd.propDraft.spec||(dbEd.propDraft.spec={});sp.create=sp.create||{b:1,vals:{}};const tb=window.SCHEMA[String(sp.create.b)];sp.create.vals[tb?tb.props.find(x=>!['formula','rollup','button'].includes(x.type)).name:'Название']='';renderBaseBuilder();return}
 if(x=t.closest('[data-pd-crdel]')){const ks=Object.keys(dbEd.propDraft.spec.create.vals);delete dbEd.propDraft.spec.create.vals[ks[+x.dataset.pdCrdel]];renderBaseBuilder();return}
 if(t.id=='pd_b_edadd'){const sp=dbEd.propDraft.spec||(dbEd.propDraft.spec={});sp.editSelf=sp.editSelf||{};const b=window.SCHEMA[String(dbEd.num)];sp.editSelf[b.props.find(x=>!['formula','rollup','button'].includes(x.type)).name]='';renderBaseBuilder();return}
 if(x=t.closest('[data-pd-eddel]')){const ks=Object.keys(dbEd.propDraft.spec.editSelf);delete dbEd.propDraft.spec.editSelf[ks[+x.dataset.pdEddel]];renderBaseBuilder();return}
 if(t.id=='pd_save'){
  const b=window.SCHEMA[String(dbEd.num)],d=dbEd.propDraft,newName=($('#pd_name').value||'').trim();
  if(!newName){toast('Введи название свойства','err');return}
  d.vis=$('#pd_vis').value;d.note=$('#pd_note').value.trim();
  const isNew=dbEd.propIdx===-1,oldName=isNew?null:b.props[dbEd.propIdx].name;
  if((isNew||oldName!=newName)&&b.props.some(x=>x.name==newName)){toast('Свойство с таким именем уже есть','err');return}
  if(d.type=='formula'){d.src=$('#pd_fsrc').value;try{LF.parse(d.src)}catch(err){toast('⚠️ Ошибка в формуле: '+err.message,'err');return;}}
  let optMig=0;
  if(d.type=='select'||d.type=='multi_select'){
   const renames=[];d.opts=(d.opts||[]).filter(o=>o.name&&o.name.trim()).map(o=>{if(o._orig&&o._orig!=o.name)renames.push([o._orig,o.name]);return{name:o.name.trim(),color:o.color||'gray'}});
   if(!isNew&&renames.length)optMig=migrateSelectOptionNames(b.num,oldName,d.type,renames);
  }
  if(d.type=='status'&&d.opts&&d.opts.status){
   const renames=[];
   Object.keys(d.opts.status).forEach(gk=>{d.opts.status[gk]=d.opts.status[gk].filter(it=>it[0]&&it[0].trim()).map(it=>{if(it[2]&&it[2]!=it[0])renames.push([it[2],it[0].trim()]);return[it[0].trim(),it[1]||'gray']})});
   if(!isNew&&renames.length)optMig=migrateSelectOptionNames(b.num,oldName,'status',renames);
  }
  if(d.type=='relation'&&isNew){
   d.target=+$('#pd_rel_t').value;d.limit=+$('#pd_rel_lim').value;const twoWay=$('#pd_rel_two')&&$('#pd_rel_two').checked;delete d._twoWay;
   if(twoWay){const tb=window.SCHEMA[String(d.target)];let fr=(($('#pd_rel_rev').value||'').trim()||b.name);if(tb.props.some(x=>x.name==fr))fr+=' ('+b.name+')';d.rev=fr;tb.props.push({n:tb.props.length+1,name:fr,type:'relation',vis:'HWE',target:b.num,limit:0,rev:newName});saveBaseMeta(tb.num)}else d.rev='';
  }else if(d.type=='relation')d.limit=+$('#pd_rel_lim').value;
  if(d.type=='rollup'){const rel=$('#pd_rl_rel')?$('#pd_rl_rel').value:'',relP=b.props.find(x=>x.name==rel);d.roll={rel,tbase:relP?relP.target:0,tprop:$('#pd_rl_tp')?$('#pd_rl_tp').value:'',agg:$('#pd_rl_agg')?$('#pd_rl_agg').value:'show_original'}}
  delete d.__b;
  if(isNew){d.name=newName;d.n=b.props.length+1;b.props.push(d);saveBaseMeta(b.num);toast('Добавлено «'+newName+'»','ok')}
  else{
   b.props[dbEd.propIdx]={...d,name:oldName};
   if(oldName!=newName){const rep=renamePropertyEverywhere(b.num,oldName,newName);toast(`Переименовано (зап.: ${rep.recs+optMig}, формул: ${rep.formulas})`,'ok')}
   else{saveBaseMeta(b.num);toast(optMig?`Обновлено (перенесено значений: ${optMig})`:'Свойство обновлено','ok')}
  }
  dbEd.propDraft=null;dbEd.propIdx=null;applyMeta();renderBaseBuilder();all();return;
 }
 if(t.id=='bb_save_meta'){const b=window.SCHEMA[String(dbEd.num)];b.icon=$('#bb_icon').value.trim();b.name=($('#bb_name').value||'').trim()||b.name;b.desc=$('#bb_desc').value.trim();const ci=+$('#bb_cont').value;if(!isNaN(ci)&&CONT[ci]){CONT.forEach(c=>{c[1]=c[1].filter(n=>n!=b.num)});if(!CONT[ci][1].includes(b.num))CONT[ci][1].push(b.num);APP_CFG.contours=clone(CONT);saveAppMeta()}saveBaseMeta(b.num);applyMeta();toast('Обновлено','ok');renderBaseBuilder();all();return}
 if(t.id=='bb_add_tpl'){const b=window.SCHEMA[String(dbEd.num)];b.templates=b.templates||[];b.templates.push({name:'Новый шаблон',vals:{},body:'## Заметки\n',isDefault:false});saveBaseMeta(b.num);renderBaseBuilder();return}
 if(x=t.closest('[data-tpl-save]')){const i=+x.dataset.tplSave,b=window.SCHEMA[String(dbEd.num)],tp=b.templates[i];tp.name=document.querySelector(`[data-tpl-k="${i}|name"]`).value.trim()||'Шаблон';tp.body=document.querySelector(`[data-tpl-k="${i}|body"]`).value;saveBaseMeta(b.num);applyMeta();toast('Шаблон сохранён','ok');renderBaseBuilder();return}
 if(x=t.closest('[data-tpl-del]')){window.SCHEMA[String(dbEd.num)].templates.splice(+x.dataset.tplDel,1);saveBaseMeta(dbEd.num);renderBaseBuilder();return}
 if(t.id=='bb_reset'){(async()=>{if(!(await PRO.UIDialog.confirm('Сбросить структуру базы №'+dbEd.num+' к заводской? Записи сохранятся.',{title:'Сброс базы',okText:'Сбросить',danger:true})))return;C.delMeta('__meta_base_'+dbEd.num);applyMeta();toast('Сброшено','ok');renderBaseBuilder();all();})();return}
 if(t.id=='bb_del_base'){(async()=>{if(!(await PRO.UIDialog.confirm('Удалить базу №'+dbEd.num+' и все её записи?',{title:'Удаление базы',okText:'Удалить',danger:true})))return;C.list(dbEd.num).forEach(r=>C.del(r.id));C.delMeta('__meta_base_'+dbEd.num);if(APP_CFG.contours){APP_CFG.contours.forEach(c=>c[1]=c[1].filter(n=>n!=dbEd.num));saveAppMeta()}$('#bmodal').className='modal';applyMeta();toast('База удалена','ok');all();})();return}
 if(t.id=='bb_add_cv'){const k=String(dbEd.num);window.CHILD_VIEWS[k]=window.CHILD_VIEWS[k]||[];window.CHILD_VIEWS[k].push({title:'📋 Связанные записи',b:1,rel:'',cols:['Название']});saveCVMeta(dbEd.num);renderBaseBuilder();return}
 if(x=t.closest('[data-cv-save]')){const i=+x.dataset.cvSave,cv=window.CHILD_VIEWS[String(dbEd.num)][i];cv.title=document.querySelector(`[data-cv-k="${i}|title"]`).value.trim()||cv.title;cv.rel=document.querySelector(`[data-cv-k="${i}|rel"]`).value;saveCVMeta(dbEd.num);applyMeta();toast('Сохранено','ok');panel();return}
 if(x=t.closest('[data-cv-mv]')){const[i,d]=x.dataset.cvMv.split('|').map(Number),a=window.CHILD_VIEWS[String(dbEd.num)],j=i+d;if(j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];saveCVMeta(dbEd.num);renderBaseBuilder();panel()}return}
 if(x=t.closest('[data-cv-del]')){window.CHILD_VIEWS[String(dbEd.num)].splice(+x.dataset.cvDel,1);saveCVMeta(dbEd.num);renderBaseBuilder();panel();return}

 // Page Editor
 if(t.id=='pe_close'||t.id=='pe_save_all'){
  try{
   if(pgEd.id&&P_MAP[pgEd.id]){
    const p=P_MAP[pgEd.id];
    const covEl=$('#pe_cover');if(covEl)p.cover=covEl.value.trim();
    const covH=$('#pe_covh');if(covH)p.coverH=+covH.value||p.coverH||168;
    const covY=$('#pe_covy');if(covY)p.coverY=+covY.value||p.coverY||50;
    savePageMeta(pgEd.id);applyMeta();
   }
  }catch(err){console.error('pe_close error:',err);}
  const pm=$('#pmodal');if(pm)pm.className='modal';
  pgEd={id:null,tab:'head'};
  try{if($('#amodel')&&$('#amodel').classList.contains('on'))renderAppBuilder();all();}catch(err){console.error('pe_close render:',err);}
  return;
 }
 if(x=t.closest('[data-pe-tab]')){pgEd.tab=x.dataset.peTab;renderPageBuilder();return}
 if(x=t.closest('[data-pe-cov]')){$('#pe_cover').value=x.dataset.peCov;return}
 if(t.id=='pe_save_head'){
  const p=P_MAP[pgEd.id];p.icon=$('#pe_icon').value.trim();p.iconImg=$('#pe_iconimg').value.trim();p.title=($('#pe_title').value||'').trim()||p.title;p.sub=$('#pe_sub').value.trim();p.parent=$('#pe_parent').value||'';p.level=(window.LIFEOS_EXT_EDITOR&&LIFEOS_EXT_EDITOR.computePageDepth)?LIFEOS_EXT_EDITOR.computePageDepth(p.id,P_MAP):(p.parent?1:0);p.cover=$('#pe_cover').value.trim();p.coverH=+$('#pe_covh').value||168;p.coverY=+$('#pe_covy').value||50;p.pageBg=$('#pe_pagebg').value.trim();p.globalFilter=!!$('#pe_gflt').checked;p.locked=!!$('#pe_lock').checked;p.archived=!!$('#pe_arch').checked;p.ayat=$('#pe_ayat').value.trim();p.mot=$('#pe_mot').value.trim();p.links=$$('[data-pe-lnk]:checked').map(el=>el.dataset.peLnk);
  const hid=new Set(APP_CFG.hiddenPages||[]);if($('#pe_hide').checked)hid.add(p.id);else hid.delete(p.id);APP_CFG.hiddenPages=[...hid];
  savePageMeta(p.id);saveAppMeta();applyMeta();toast('Шапка сохранена','ok');renderPageBuilder();all();return;
 }
 if(t.id=='pe_reset'){(async()=>{if(!(await PRO.UIDialog.confirm('Сбросить настройки этой страницы к заводским?',{title:'Сброс страницы',okText:'Сбросить',danger:true})))return;C.delMeta('__meta_page_'+pgEd.id);applyMeta();toast('Сброшено','ok');renderPageBuilder();all();})();return}
 if(t.id=='pe_del'){(async()=>{if(!(await PRO.UIDialog.confirm('Удалить эту страницу?',{title:'Удаление страницы',okText:'Удалить',danger:true})))return;if(window.LIFEOS_EXT_EDITOR&&P_MAP[pgEd.id])LIFEOS_EXT_EDITOR.pushPageTrash(P_MAP[pgEd.id]);C.delMeta('__meta_page_'+pgEd.id);APP_CFG.pageOrder=(APP_CFG.pageOrder||[]).filter(id=>id!=pgEd.id);saveAppMeta();$('#pmodal').className='modal';st.page='P0';applyMeta();toast('Удалено','ok');all();})();return}
 if(t.id=='pe_add_btn'){const p=P_MAP[pgEd.id];p.btns=p.btns||[];p.btns.push({label:'➕ Задача',b:1,vals:{'Тип':'Задача','Статус':'Не начато','Дата':'TODAY'}});savePageMeta(p.id);renderPageBuilder();return}
 if(x=t.closest('[data-pb-save]')){const i=+x.dataset.pbSave,p=P_MAP[pgEd.id],btn=p.btns[i];btn.label=document.querySelector(`[data-pb-k="${i}|label"]`).value.trim()||btn.label;const sp=document.querySelector(`[data-pb-sp="${i}"]`).value;if(sp){btn.special=sp;delete btn.b;delete btn.vals}else{delete btn.special;btn.b=+document.querySelector(`[data-pb-b="${i}"]`).value;try{btn.vals=JSON.parse(document.querySelector(`[data-pb-vals="${i}"]`).value||'{}')}catch(err){toast('Ошибка JSON','err');return}}savePageMeta(p.id);applyMeta();toast('Кнопка сохранена','ok');renderPageBuilder();all();return}
 if(x=t.closest('[data-pb-mv]')){const[i,d]=x.dataset.pbMv.split('|').map(Number),a=P_MAP[pgEd.id].btns,j=i+d;if(j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];savePageMeta(pgEd.id);renderPageBuilder();all()}return}
 if(x=t.closest('[data-pb-del]')){P_MAP[pgEd.id].btns.splice(+x.dataset.pbDel,1);savePageMeta(pgEd.id);renderPageBuilder();all();return}
 if(t.id=='ap_bgclr'){APP_CFG.bgImage='';if($('#ap_bgimg'))$('#ap_bgimg').value='';saveAppMeta();applyTheme();renderAppBuilder();return}
 if(t.id=='clr_reccov'&&st.open){const r=C.DB.rec[st.open];if(r){C.setv(r,'_cover','');all()}return}
 if(x=t.closest('[data-pe-addblk]')){
  const p=P_MAP[pgEd.id],bt=x.dataset.peAddblk;p.blocks=p.blocks||[];
  if(bt=='views')p.blocks.push({type:'views',title:'📋 Новый вид',tabs:[{name:'Все',b:1,mode:'table',cols:['Название','Статус','Дата']}]});
  else if(bt=='image')p.blocks.push({type:'image',url:'',height:220,fit:'contain',caption:'',link:''});
  else if(bt=='embed')p.blocks.push({type:'embed',title:'Макет Canva / Виджет',url:'',height:380});
  else if(bt=='widget')p.blocks.push({type:'widget',kind:'clock_progress',title:'Ритм дня',subtitle:'',targetDate:'',images:['','','','']});
  else if(bt=='banner')p.blocks.push({type:'banner',title:'Новый раздел',style:'line',subtitle:''});
  else if(bt=='html')p.blocks.push({type:'html',title:'📝 Заметка',text:'Текст...',style:'default'});
  else if(bt=='toggle')p.blocks.push({type:'toggle',title:'▸ Новый блок',text:'Текст...'});
  else if(bt=='row')p.blocks.push({type:'row',cols:[{type:'html',title:'Колонка 1',text:''},{type:'html',title:'Колонка 2',text:''}]});
  else if(bt=='row3')p.blocks.push({type:'row',cols:[{type:'image',url:'',height:160,fit:'cover',caption:'Карточка 1'},{type:'image',url:'',height:160,fit:'cover',caption:'Карточка 2'},{type:'image',url:'',height:160,fit:'cover',caption:'Карточка 3'}]});
  else if(bt=='ctabs')p.blocks.push({type:'ctabs',tabs:[{name:'Вкладка 1',block:{type:'html',title:'Заметка 1',text:''}},{name:'Вкладка 2',block:{type:'html',title:'Заметка 2',text:''}}]});
  else if(bt=='synced')p.blocks.push({type:'synced',syncId:Object.keys(SYNC_BLOCKS)[0]||'min_day'});
  savePageMeta(p.id);renderPageBuilder();all();return;
 }
 if(x=t.closest('[data-bk-mv]')){const[path,d]=x.dataset.bkMv.split('|'),p=P_MAP[pgEd.id],{arr,idx}=getParentArrAtPath(p,path),j=idx+Number(d);if(j>=0&&j<arr.length){[arr[idx],arr[j]]=[arr[j],arr[idx]];savePageMeta(p.id);renderPageBuilder();all()}return}
 if(x=t.closest('[data-bk-del]')){const path=x.dataset.bkDel;(async()=>{if(!(await PRO.UIDialog.confirm('Удалить этот блок со страницы?',{title:'Удаление блока',okText:'Удалить',danger:true})))return;const p=P_MAP[pgEd.id],{arr,idx}=getParentArrAtPath(p,path);arr.splice(idx,1);savePageMeta(p.id);renderPageBuilder();all();})();return}
 if(x=t.closest('[data-bk-save]')){const path=x.dataset.bkSave,p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path);$$(`[data-bk-k^="${path}|"]`).forEach(el=>{blk[el.dataset.bkK.split('|')[1]]=el.value});const ta=document.querySelector(`[data-bk-text="${path}"]`);if(ta){blk.text=ta.value;delete blk.content}savePageMeta(p.id);applyMeta();toast('Блок сохранён','ok');refreshMain();return}
 if(x=t.closest('[data-bk-savehub]')){const path=x.dataset.bkSavehub,p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path);(blk.groups||[]).forEach((g,gi)=>{const ti=document.querySelector(`[data-hub-t="${path}|${gi}"]`);if(ti)g.title=ti.value;g.pages=$$(`[data-hub-p^="${path}|${gi}|"]:checked`).map(el=>el.dataset.hubP.split('|')[2])});savePageMeta(p.id);applyMeta();toast('Хаб сохранён','ok');refreshMain();return}
 if(x=t.closest('[data-bk-addkid]')){const[path,kt]=x.dataset.bkAddkid.split('|'),p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path);blk.blocks=blk.blocks||[];blk.blocks.push(kt=='views'?{type:'views',title:'📋 Вид',tabs:[{name:'Список',b:1,mode:'list',cols:['Название','Статус']}]}:{type:'html',title:'',text:'Текст...',style:'default'});savePageMeta(p.id);renderPageBuilder();return}
 if(x=t.closest('[data-bk-addtab]')){const p=P_MAP[pgEd.id],blk=getBlockAtPath(p,x.dataset.bkAddtab);blk.tabs=blk.tabs||[];blk.tabs.push({name:'Новая вкладка',b:1,mode:'table',cols:['Название']});savePageMeta(p.id);renderPageBuilder();return}
 if(x=t.closest('[data-tb-mv]')){const[path,ti,d]=x.dataset.tbMv.split('|'),p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path),j=+ti+Number(d);if(j>=0&&j<blk.tabs.length){[blk.tabs[+ti],blk.tabs[j]]=[blk.tabs[j],blk.tabs[+ti]];savePageMeta(p.id);renderPageBuilder();refreshMain()}return}
 if(x=t.closest('[data-tb-dup]')){const[path,ti]=x.dataset.tbDup.split('|'),p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path),orig=blk.tabs[+ti];if(orig){const cp=clone(orig);cp.name=(cp.name||'Вид')+' (копия)';blk.tabs.splice(+ti+1,0,cp);savePageMeta(p.id);renderPageBuilder();refreshMain();toast('Представление продублировано','ok');}return}
 if(x=t.closest('[data-tb-lnk]')){if(window.LIFEOS_EXT_DB)LIFEOS_EXT_DB.copyViewLink(pgEd.id,+x.dataset.tbLnk,toast);return}
 if(x=t.closest('[data-tb-del]')){const[path,ti]=x.dataset.tbDel.split('|'),p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path);blk.tabs.splice(+ti,1);savePageMeta(p.id);renderPageBuilder();refreshMain();return}
 if(x=t.closest('[data-cf-add]')){const[path,ti]=x.dataset.cfAdd.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];tab.customFilter=tab.customFilter||[];const tb=C.base(tab.b);tab.customFilter.push({prop:tb?tb.props[0].name:'',op:'contains',val:''});savePageMeta(p.id);renderPageBuilder();return}
 if(x=t.closest('[data-cf-del]')){const[path,ti,ri]=x.dataset.cfDel.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];tab.customFilter.splice(+ri,1);savePageMeta(p.id);renderPageBuilder();return}
 if(x=t.closest('[data-tb-save]')){
  const[path,ti]=x.dataset.tbSave.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];
  $$(`[data-tb-k^="${path}|${ti}|"]`).forEach(el=>{const k=el.dataset.tbK.split('|')[2];if(k=='limit')tab.limit=+el.value||undefined;else if(el.value)tab[k]=el.value;else delete tab[k]});
  const qa=document.querySelector(`[data-tb-qa="${path}|${ti}"]`);tab.quickAdd=!!(qa&&qa.checked);
  const cm=document.querySelector(`[data-cf-mode="${path}|${ti}"]`);if(cm)tab.customFilterMode=cm.value;
  if(tab.mode=='chart'){
   tab.chart=tab.chart||{};
   $$(`[data-ch-k^="${path}|${ti}|"]`).forEach(el=>{const ck=el.dataset.chK.split('|')[2];tab.chart[ck]=ck=='max'?(+el.value||10):el.value});
  }
  if(tab.customFilter)tab.customFilter.forEach((ru,ri)=>{const ep=document.querySelector(`[data-cf-k="${path}|${ti}|${ri}|prop"]`),eo=document.querySelector(`[data-cf-k="${path}|${ti}|${ri}|op"]`),ev=document.querySelector(`[data-cf-k="${path}|${ti}|${ri}|val"]`);if(ep)ru.prop=ep.value;if(eo)ru.op=eo.value;if(ev)ru.val=ev.value});
  savePageMeta(p.id);applyMeta();toast('Вкладка сохранена','ok');refreshMain();return;
 }

 // Global App Builder (Brand, Pages, Bases, Automations, Synced Blocks, Backup)
 if(t.id=='ap_close'||t.id=='ap_close2'){$('#amodel').className='modal';return}
 if(x=t.closest('[data-ap-tab]')){appEd.tab=x.dataset.apTab;renderAppBuilder();return}
 if(x=t.closest('[data-ap-theme]')){const tk=x.dataset.apTheme,tv=THEMES[tk];if(tv){APP_CFG.theme=clone(tv);APP_CFG.darkMode=(tk=='dark');if(!APP_CFG.darkMode)APP_CFG.savedLightTheme=clone(tv);applyTheme();renderAppBuilder()}return}
 if(t.id=='ap_save_brand'){
  APP_CFG.icon=$('#ap_icon').value.trim()||'🥥';APP_CFG.title=$('#ap_title').value.trim()||'Life OS';APP_CFG.subtitle=$('#ap_sub').value.trim();APP_CFG.font=$('#ap_font').value;APP_CFG.fs=$('#ap_fs').value;
  APP_CFG.theme={...APP_CFG.theme,bg:$('#ap_c_bg').value,side:$('#ap_c_side').value,card:$('#ap_c_card').value,brownBg:$('#ap_c_brownBg').value,brown:$('#ap_c_brown').value,brownD:$('#ap_c_brown').value,ink:$('#ap_c_ink').value};
  APP_CFG.bgImage=$('#ap_bgimg').value.trim();
  APP_CFG.bgOpacity=(+$('#ap_bgop').value||80)/100;
  APP_CFG.bgBlur=+$('#ap_bgblur').value||0;
  APP_CFG.glassCards=!!$('#ap_glass').checked;
  saveAppMeta();applyTheme();toast('Оформление и фон сохранены','ok');side();return;
 }
 if(t.id=='ap_new_page'){createNewPage();return}
 if(x=t.closest('[data-ap-pgmv]')){const[i,d]=x.dataset.apPgmv.split('|').map(Number),j=i+d;if(j>=0&&j<PAGES.length){[PAGES[i],PAGES[j]]=[PAGES[j],PAGES[i]];APP_CFG.pageOrder=PAGES.map(x=>x.id);saveAppMeta();renderAppBuilder();side()}return}
 if(x=t.closest('[data-ap-pged]')){openPageBuilder(x.dataset.apPged,'head');return}
 if(t.id=='ap_save_pages'){const hid=[];PAGES.forEach(pg=>{const ei=document.querySelector(`[data-ap-pgi="${pg.id}"]`),et=document.querySelector(`[data-ap-pgt="${pg.id}"]`),eh=document.querySelector(`[data-ap-pgh="${pg.id}"]`);let ch=false;if(ei&&ei.value.trim()!=pg.icon){pg.icon=ei.value.trim();ch=true}if(et&&et.value.trim()&&et.value.trim()!=pg.title){pg.title=et.value.trim();ch=true}if(ch)savePageMeta(pg.id);if(eh&&!eh.checked)hid.push(pg.id)});APP_CFG.hiddenPages=hid;APP_CFG.pageOrder=PAGES.map(x=>x.id);saveAppMeta();applyMeta();toast('Страницы обновлены','ok');renderAppBuilder();all();return}
 if(t.id=='ap_new_cont'){(async()=>{const cn=await PRO.UIDialog.prompt('Название нового контура меню:',{title:'➕ Новый контур',okText:'Создать'});if(!cn||!cn.trim())return;CONT.push([cn.trim(),[]]);APP_CFG.contours=clone(CONT);saveAppMeta();renderAppBuilder();all();})();return}
 if(x=t.closest('[data-ap-csave]')){const ci=+x.dataset.apCsave,el=document.querySelector(`[data-ap-cn="${ci}"]`);if(el&&el.value.trim()){CONT[ci][0]=el.value.trim();APP_CFG.contours=clone(CONT);saveAppMeta();toast('Контур переименован','ok');refreshMain()}return}
 if(x=t.closest('[data-ap-cdel]')){CONT.splice(+x.dataset.apCdel,1);APP_CFG.contours=clone(CONT);saveAppMeta();renderAppBuilder();return}
 if(t.id=='ar_add'){AUTO_RULES.push({id:'ar_'+Date.now().toString(36),name:'Новое правило',enabled:true,trigger:'on_change',b:1,prop:'Статус',val:'Завершено',action:'edit_self',setProp:'Завершено',setVal:'$NOW'});saveAutoMeta();renderAppBuilder();return}
 if(x=t.closest('[data-ar-save]')){
  const i=+x.dataset.arSave,rl=AUTO_RULES[i];
  $$(`[data-ar-k^="${i}|"]`).forEach(el=>{const k=el.dataset.arK.split('|')[1];rl[k]=k=='targetBase'?+el.value:el.value});
  const cv=document.querySelector(`[data-ar-cv="${i}"]`);if(cv){try{rl.createVals=JSON.parse(cv.value||'{}')}catch(err){toast('Ошибка JSON в полях правила','err');return}}
  saveAutoMeta();toast('Правило сохранено','ok');renderAppBuilder();save();return;
 }
 if(x=t.closest('[data-ar-del]')){AUTO_RULES.splice(+x.dataset.arDel,1);saveAutoMeta();renderAppBuilder();save();return}
 if(t.id=='sb_add'){(async()=>{const ttl=await PRO.UIDialog.prompt('Заголовок нового синхроблока:',{title:'🔄 Новый синхроблок',okText:'Создать'});if(!ttl||!ttl.trim())return;const id='sb_'+Date.now().toString(36).slice(-5);SYNC_BLOCKS[id]={id,title:ttl.trim(),style:'brown',text:'Текст общего блока…'};saveSyncMeta();renderAppBuilder();all();})();return}
 if(x=t.closest('[data-sb-save]')){const id=x.dataset.sbSave,sb=SYNC_BLOCKS[id];$$(`[data-sb-k^="${id}|"]`).forEach(el=>{sb[el.dataset.sbK.split('|')[1]]=el.value});saveSyncMeta();toast('Синхроблок обновлён на всех страницах','ok');refreshMain();save();return}
 if(x=t.closest('[data-sb-del]')){delete SYNC_BLOCKS[x.dataset.sbDel];saveSyncMeta();renderAppBuilder();refreshMain();save();return}
 if(t.id=='ap_exp_meta'){const mrec={};Object.entries(C.DB.rec).forEach(([id,r])=>{if(r.b<0&&r.b>=-8)mrec[id]=r});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({rec:mrec,del:{}})],{type:'application/json'}));a.download='life-os-settings-'+todayISO()+'.json';a.click();toast('Настройки выгружены','ok');return}
 if(t.id=='ap_reset_meta'){(async()=>{if(!(await PRO.UIDialog.confirm('Сбросить ВСЕ настройки, темы, страницы, автоправила и свойства к заводским? Пользовательские записи и медиареестр сохранятся.',{title:'Сброс настроек',okText:'Сбросить всё',danger:true})))return;Object.values(C.DB.rec).filter(r=>r.b<0&&r.b>=-8).forEach(r=>C.delMeta(r.id));applyMeta();toast('Сброшено','ok');renderAppBuilder();all();})();return}

 // Standard runtime events
 if(x=t.closest('[data-copt-add]')){const[bn,pn]=x.dataset.coptAdd.split('|'),inp=document.querySelector(`[data-copt="${CSS.escape(x.dataset.coptAdd)}"]`);if(inp&&inp.value.trim()){const val=inp.value.trim();addCustomOpt(+bn,pn,val);const r=C.DB.rec[st.open];if(r)C.setv(r,pn,val);toast('Добавлен вариант: '+val,'ok');all()}return}
 if(x=t.closest('[data-rbtn]')){e.stopPropagation();const[id,nm]=x.dataset.rbtn.split('|'),r=C.DB.rec[id];if(r)runBtn(r,C.pdef(r.b,nm));return}
 if(x=t.closest('[data-pbtn]')){runPageBtn(JSON.parse(x.dataset.pbtn));return}
 if(x=t.closest('[data-vadd]')){const bnum=+x.dataset.vadd;let extra={};try{extra=JSON.parse(x.dataset.vvals||'{}')}catch(err){}createWithVals(bnum,extra,true);toast('Новая запись в №'+bnum,'ok');all();return}
 if(x=t.closest('[data-page]')){$('#amodel').className='modal';$('#bmodal').className='modal';st.view='page';st.page=x.dataset.page;st.open=null;st.sideOpen=false;all();return}
 if(x=t.closest('[data-b]')){$('#amodel').className='modal';$('#bmodal').className='modal';st.view='base';st.b=+x.dataset.b;st.open=null;st.blimit=50;st.q='';st.bulkSel={};st.sideOpen=false;all();return}
 if(x=t.closest('[data-tab]')){const[k,i]=x.dataset.tab.split('|');st.tabs[k]=+i;refreshMain();return}
 if(x=t.closest('[data-ft-cyc]')){const pn=x.dataset.ftCyc,ms=(window.LIFEOS_EXT_DBP&&LIFEOS_EXT_DBP.FT_MODES)||['sum','avg','min','max','count'];st.ftMode=st.ftMode||{};const cur=st.ftMode[pn]||'sum';st.ftMode[pn]=ms[(ms.indexOf(cur)+1)%ms.length];refreshMain();return}
 if(x=t.closest('[data-sort]')){const[k,col]=x.dataset.sort.split('|'),cur=st.sort[k];st.sort[k]={col,dir:(cur&&cur.col==col)?-cur.dir:1};refreshMain();return}
 if(t.id=='cprev'){st.calOff--;refreshMain();return}
 if(t.id=='cnext'){st.calOff++;refreshMain();return}
 if(t.id=='ctoday'){st.calOff=0;refreshMain();return}
 if(t.id=='bmore'){st.blimit+=50;renderBase();return}
 if(t.id=='ball'){st.blimit=99999;renderBase();return}
 if(x=t.closest('[data-vmore]')){const k=x.dataset.vmore;st.vLimit[k]=(st.vLimit[k]||60)+60;refreshMain();return}
 if(x=t.closest('[data-vall]')){st.vLimit[x.dataset.vall]=999999;refreshMain();return}
 if(t.id=='add'){createWithVals(st.b,{},true);all();return}
 if(t.id=='ext_pivot'&&window.LIFEOS_EXT_DB){LIFEOS_EXT_DB.openPivotModal(st.b,{C,title});return}
 if(t.id=='ext_form'){if(window.LIFEOS_EXT_FT)LIFEOS_EXT_FT.openFormStudioModal(st.b,{C,save,all,toast});else if(window.LIFEOS_EXT_DB)LIFEOS_EXT_DB.openFormModal(st.b,{C,save,all,toast});return}
 if(t.id=='ext_sprints'&&window.LIFEOS_EXT_FT){LIFEOS_EXT_FT.openSprintManagerModal(st.b,{C,saveBaseMeta,applyMeta,all,save,toast});return}
 if(t.id=='csv'){const n=st.b,P=C.props(n).filter(p=>p.type!='button'),R=C.list(n),rows=[P.map(p=>'"'+p.name.replace(/"/g,'""')+'"').join(',')].concat(R.map(r=>P.map(p=>'"'+String(LF.fmt(C.get(r,p.name))).replace(/"/g,'""')+'"').join(',')));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\n')],{type:'text/csv;charset=utf-8'}));a.download=`life-os-base-${n}.csv`;a.click();toast('CSV выгружен','ok');return}
 if(t.id=='x'){st.open=null;panel();return}
 if(t.id=='dup'&&st.open){const src=C.DB.rec[st.open];if(!src)return;const copyV=clone(src.v),tp=titleProp(src.b);if(tp&&copyV[tp.name])copyV[tp.name]+=' (копия)';C.props(src.b).filter(p=>p.type=='relation').forEach(p=>delete copyV[p.name]);const nw=C.create(src.b,copyV);st.open=nw.id;toast('Продублировано','ok');all();return}
 if(t.id=='del'&&st.open){C.trash(st.open);st.open=null;toast('Перемещено в корзину (можно восстановить)','ok');all();return}
 if(x=t.closest('[data-un]')){e.stopPropagation();const[n,id]=x.dataset.un.split('|'),r=C.DB.rec[st.open];C.setv(r,n,(r.v[n]||[]).filter(y=>y!=id));all();return}
 if(x=t.closest('[data-open]')){e.stopPropagation();st.open=x.dataset.open;panel();return}
 if(x=t.closest('[data-btn]')){const r=C.DB.rec[st.open];runBtn(r,C.pdef(r.b,x.dataset.btn));return}
 if(x=t.closest('[data-r]')){st.open=x.dataset.r;panel();return}
 if(t.id=='exp'){
  try{localStorage.setItem('lifeos_last_backup',Date.now())}catch(e){}
  (async()=>{
   let expRec=C.DB.rec;
   const lb=(APP_CFG.pinHash&&APP_CFG.lockedBases)||[];
   if(lb.length){
    const incLocked=await PRO.UIDialog.confirm('В базе есть закрытые ПИН-кодом разделы ('+lb.length+'). Включить их в открытый JSON-экспорт?\n\nРекомендуется нажать «Исключить закрытые» или использовать 🔐 AES-бэкап.',{title:'🔐 Закрытые базы при экспорте',okText:'Включить всё',cancelText:'Исключить закрытые'});
    if(!incLocked){
     expRec={};
     Object.entries(C.DB.rec).forEach(([id,r])=>{if(!r||r.b<=0||!lb.includes(r.b)||st.pinUnlocked['b_'+r.b])expRec[id]=r;});
    }
   }
   const mediaRegistry=(window.MEDIA_LIB&&MEDIA_LIB.exportRegistryCompact)?await MEDIA_LIB.exportRegistryCompact():[];
   const planPhotos=await _exportPlanPhotosPayload();
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'6.8.0',exportedAt:new Date().toISOString(),rec:expRec,del:C.DB.del,audit:V64.getAuditLog(),mediaRegistry,planPhotos},null,2)],{type:'application/json'}));
   a.download='life-os-'+todayISO()+'.json';a.click();
   toast('Бэкап сохранён ('+Object.keys(expRec).length+' объектов'+(mediaRegistry.length?(', медиареестр: '+mediaRegistry.length):'')+')','ok');
  })();return;
 }
 if(t.id=='imp'){$('#file').click();return}
 if(t.id=='spull'||t.id=='mpull'){syncNow(false,false);return}
});

document.addEventListener('submit',e=>{
 const f=e.target.closest('form.qadd');if(!f)return;e.preventDefault();
 const inp=f.querySelector('input'),txt=(inp.value||'').trim();if(!txt)return;
 const bnum=+f.dataset.qa;let extra={};try{extra=JSON.parse(f.dataset.qav||'{}')}catch(err){}
 const tp=titleProp(bnum);if(tp)extra[tp.name]=txt;
 createWithVals(bnum,extra,false);inp.value='';toast('Добавлено: '+txt,'ok');renderMainOnly(true);
});

document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id=='q'){st.q=t.value;clearTimeout(st.searchTimer);st.searchTimer=setTimeout(()=>{const p=t.selectionStart;renderBase();const q=$('#q');if(q){q.focus();q.setSelectionRange(p,p)}},140);return}
 if(t.id=='qf_inp'){renderQF(t.value);return}
 if(t.id=='ap_bgop'){APP_CFG.bgOpacity=(+t.value||80)/100;applyBg();const lb=t.previousElementSibling;if(lb)lb.textContent='Мягкость подложки (вуаль: '+t.value+'%)';return}
 if(t.id=='ap_bgblur'){APP_CFG.bgBlur=+t.value||0;applyBg();const lb=t.previousElementSibling;if(lb)lb.textContent='Размытие фона ('+t.value+' px)';return}
 if(t.dataset.vq!=null){const k=t.dataset.vq;st.vSearch[k]=t.value;clearTimeout(st.searchTimer);st.searchTimer=setTimeout(()=>{const pos=t.selectionStart;refreshMain();const el=document.querySelector(`[data-vq="${CSS.escape(k)}"]`);if(el){el.focus();el.setSelectionRange(pos,pos)}},140);return}
 if(dbEd.propDraft){
  if(t.id=='pd_name')dbEd.propDraft.name=t.value;
  else if(t.id=='pd_note')dbEd.propDraft.note=t.value;
  else if(t.id=='pd_fsrc'){dbEd.propDraft.src=t.value;const tb=$('#pd_ftype');if(tb)tb.textContent='тип: '+inferFormulaType(t.value);}
  else if(t.dataset.pdOptn!=null)dbEd.propDraft.opts[+t.dataset.pdOptn].name=t.value;
  else if(t.dataset.pdStn!=null){const[g,i]=t.dataset.pdStn.split('|');dbEd.propDraft.opts.status[g][+i][0]=t.value}
  else if(t.dataset.pdCrv!=null){const ks=Object.keys(dbEd.propDraft.spec.create.vals);dbEd.propDraft.spec.create.vals[ks[+t.dataset.pdCrv]]=t.value}
  else if(t.dataset.pdEdv!=null){const ks=Object.keys(dbEd.propDraft.spec.editSelf);dbEd.propDraft.spec.editSelf[ks[+t.dataset.pdEdv]]=t.value}
 }
 if(pgEd.id&&P_MAP[pgEd.id]){
  if(t.dataset.bkText!=null){const blk=getBlockAtPath(P_MAP[pgEd.id],t.dataset.bkText);blk.text=t.value;delete blk.content}
  else if(t.dataset.bkK!=null){const[path,k]=t.dataset.bkK.split('|');getBlockAtPath(P_MAP[pgEd.id],path)[k]=t.value}
  else if(t.dataset.bkCimg!=null){const[path,ci]=t.dataset.bkCimg.split('|'),blk=getBlockAtPath(P_MAP[pgEd.id],path);blk.images=blk.images||['','','',''];blk.images[+ci]=t.value}
  else if(t.dataset.tbK!=null){const[path,ti,k]=t.dataset.tbK.split('|'),tab=getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti];if(k=='limit')tab.limit=+t.value||undefined;else if(t.value)tab[k]=t.value;else delete tab[k]}
  else if(t.dataset.cfK!=null){const[path,ti,ri,k]=t.dataset.cfK.split('|');getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti].customFilter[+ri][k]=t.value}
 }
 const r=C.DB.rec[st.open];if(!r||r.b<=0)return;
 if(t.dataset.body){C.setv(r,'_body',t.value,{noSnap:true});updateBodyPopover(t);save();return}
 if(t.dataset.p!=null&&['INPUT','TEXTAREA'].includes(t.tagName)&&!['checkbox','date','time'].includes(t.type)){
  const d=C.pdef(r.b,t.dataset.p);if(!d)return;C.setv(r,d.name,t.value,{noSnap:true});refreshComputedInPanel();
  clearTimeout(st.panelRenderTimer);st.panelRenderTimer=setTimeout(()=>refreshMain(),350);save();
 }
});

document.addEventListener('change',async e=>{
 const t=e.target;

 // Google Drive file upload input
 if(t.id=='up_file'){
  const f=t.files[0];t.value='';if(!f||!pendingUpload)return;
  const target=pendingUpload;pendingUpload=null;
  try{
   const up=await uploadFileToDrive(f);if(!up)return;
   const parts=target.split('|'),kind=parts[0],arg=parts[1],arg2=parts[2];
   if(kind=='prop'){const r=C.DB.rec[st.open];if(r){const fs=V6.parseFiles(r.v[arg]);fs.push({url:up.url,name:up.name||'Файл'});C.setv(r,arg,JSON.stringify(fs));all()}}
   else if(kind=='reccov'){const r=C.DB.rec[arg];if(r){C.setv(r,'_cover',up.url);all()}}
   else if(kind=='appbg'){APP_CFG.bgImage=up.url;if($('#ap-studio')&&$('#ap-studio').classList.contains('on')){if($('#as_bgimg'))$('#as_bgimg').value=up.url;applyTheme();}else{saveAppMeta();if($('#ap_bgimg'))$('#ap_bgimg').value=up.url;applyTheme();renderAppBuilder();save();}}
   else if(kind=='cover'){const p=P_MAP[arg];if(p){p.cover=up.url;savePageMeta(p.id);if($('#pe_cover'))$('#pe_cover').value=up.url;refreshMain();save()}}
   else if(kind=='iconimg'){const p=P_MAP[arg];if(p){p.iconImg=up.url;savePageMeta(p.id);if($('#pe_iconimg'))$('#pe_iconimg').value=up.url;refreshMain();save()}}
   else if(kind=='pagebg'){const p=P_MAP[arg];if(p){p.pageBg=up.url;savePageMeta(p.id);if($('#pe_pagebg'))$('#pe_pagebg').value=up.url;applyBg(p);save()}}
   else if(kind=='blkimg'&&pgEd.id&&P_MAP[pgEd.id]){const p=P_MAP[pgEd.id],blk=getBlockAtPath(p,arg);blk.url=up.url;savePageMeta(p.id);renderPageBuilder();refreshMain();save()}
   else if(kind=='cimg'&&pgEd.id&&P_MAP[pgEd.id]){const p=P_MAP[pgEd.id],blk=getBlockAtPath(p,arg);blk.images=blk.images||['','','',''];blk.images[+arg2]=up.url;savePageMeta(p.id);renderPageBuilder();refreshMain();save()}
   else if(kind=='body'){const r=C.DB.rec[st.open];if(r){const md=up.isImage?`\n![${up.name}](${up.url})\n`:`\n[📎 ${up.name}](${up.viewUrl})\n`;C.setv(r,'_body',(r.v._body||'')+md);if(window.LIFEOS_EDITOR)LIFEOS_EDITOR.resetCache();panel();save()}}
  }catch(err){toast('⚠ '+err.message,'err')}
  return;
 }

 // CSV File picker & mapping
 if(t.id=='csv_file'){
  const f=t.files[0];if(!f)return;
  const rows=M.parseCSV(await f.text());if(rows.length<2){toast('В CSV нет строк данных','err');return}
  csvState.headers=rows[0];csvState.rows=rows.slice(1);
  const bprops=C.props(csvState.b);
  csvState.map=csvState.headers.map(h=>{const hl=h.trim().toLowerCase();const m=bprops.find(p=>p.name.toLowerCase()==hl)||bprops.find(p=>p.name.toLowerCase().includes(hl)||hl.includes(p.name.toLowerCase()));return m?m.name:''});
  renderCsvModal();return;
 }
 if(t.dataset.csvM!=null){csvState.map[+t.dataset.csvM]=t.value;return}

 // Interactive rich-body checklist toggle
 if(t.dataset.btodo!=null){
  const r=C.DB.rec[st.open];if(!r)return;
  const li=+t.dataset.btodo,lines=String(r.v._body||'').split('\n');
  if(lines[li]!=null){lines[li]=lines[li].replace(/\[( |x|X)\]/,t.checked?'[x]':'[ ]');C.setv(r,'_body',lines.join('\n'));panel();save()}return;
 }

 // Chart group selector, Timeline scale, Live View filter, Bulk checkboxes
 if(t.dataset.cgrp){st[t.dataset.cgrp]=t.value;refreshMain();return}
 if(t.id=='tl_scale'){st.tlScale=t.value;refreshMain();return}
 if(t.dataset.vf){const[k,prop]=t.dataset.vf.split('|');st.vFilter[k]=t.value?{prop,val:t.value}:{};refreshMain();return}
 if(t.id=='bulk_all'){$$('input[data-bsel]').forEach(el=>{const id=el.dataset.bsel;if(t.checked)st.bulkSel[id]=true;else delete st.bulkSel[id]});renderBase();return}
 if(t.dataset.bsel){if(t.checked)st.bulkSel[t.dataset.bsel]=true;else delete st.bulkSel[t.dataset.bsel];renderBase();return}

 // Automations builder selects
 if(t.dataset.arEn!=null){AUTO_RULES[+t.dataset.arEn].enabled=t.checked;saveAutoMeta();save();return}
 if(t.dataset.arB!=null){AUTO_RULES[+t.dataset.arB].b=+t.value;saveAutoMeta();renderAppBuilder();return}
 if(t.dataset.arAct!=null){AUTO_RULES[+t.dataset.arAct].action=t.value;saveAutoMeta();renderAppBuilder();return}
 if(t.dataset.arK!=null&&t.tagName=='SELECT'){const[i,k]=t.dataset.arK.split('|');AUTO_RULES[+i][k]=k=='targetBase'?+t.value:t.value;if(k=='trigger')renderAppBuilder();return}

 // Database Builder selects
 if(t.dataset.bbPvis!=null){window.SCHEMA[String(dbEd.num)].props[+t.dataset.bbPvis].vis=t.value;saveBaseMeta(dbEd.num);applyMeta();toast('Видимость обновлена','ok');all();return}
 if(t.dataset.tplDef!=null){const i=+t.dataset.tplDef,b=window.SCHEMA[String(dbEd.num)];b.templates.forEach((tp,k)=>tp.isDefault=(k==i&&t.checked));saveBaseMeta(b.num);return}
 if(t.dataset.cvB!=null){const i=+t.dataset.cvB,cv=window.CHILD_VIEWS[String(dbEd.num)][i];cv.b=+t.value;const tb=window.SCHEMA[String(cv.b)],rel=tb&&tb.props.find(x=>x.type=='relation'&&Number(x.target)==dbEd.num);cv.rel=rel?rel.name:'';cv.cols=['Название'];saveCVMeta(dbEd.num);renderBaseBuilder();return}
 if(t.dataset.cvCol!=null){const[i,nm]=t.dataset.cvCol.split('|'),cv=window.CHILD_VIEWS[String(dbEd.num)][+i],s=new Set(cv.cols||[]);t.checked?s.add(nm):s.delete(nm);cv.cols=[...s];return}
 if(dbEd.propDraft){
  const d=dbEd.propDraft;
  if(t.id=='pd_type'){d.type=t.value;if(d.type=='select'||d.type=='multi_select')d.opts=d.opts&&Array.isArray(d.opts)?d.opts:[{name:'Вариант 1',color:'gray'}];if(d.type=='status')d.opts={status:{to_do:[['Не начато','gray']],in_progress:[['В работе','blue']],complete:[['Готово','green']]},default:'Не начато'};if(d.type=='relation'){d.target=1;d.limit=0;d._twoWay=true;d.rev=window.SCHEMA[String(dbEd.num)].name}if(d.type=='rollup')d.roll={rel:'',tbase:0,tprop:'',agg:'show_original'};if(d.type=='button')d.spec={create:{b:1,vals:{}},openNew:true};renderBaseBuilder();return}
  if(t.id=='pd_vis'){d.vis=t.value;return}if(t.id=='pd_time'){d.time=t.checked;return}
  if(t.id=='pd_prefix'){d.prefix=(t.value||'').trim().toUpperCase();return}
  if(t.dataset.pdOptc!=null){d.opts[+t.dataset.pdOptc].color=t.value;return}
  if(t.dataset.pdStc!=null){const[g,i]=t.dataset.pdStc.split('|');d.opts.status[g][+i][1]=t.value;return}
  if(t.id=='pd_stdef'){d.opts.default=t.value;return}
  if(t.id=='pd_rl_rel'){d.roll.rel=t.value;const rp=window.SCHEMA[String(dbEd.num)].props.find(x=>x.name==t.value);d.roll.tbase=rp?rp.target:0;renderBaseBuilder();return}
  if(t.id=='pd_rl_tp'){d.roll.tprop=t.value;return}if(t.id=='pd_rl_agg'){d.roll.agg=t.value;return}
  if(t.id=='pd_b_hascr'){d.spec=d.spec||{};if(t.checked)d.spec.create={b:1,vals:{}};else delete d.spec.create;renderBaseBuilder();return}
  if(t.id=='pd_b_hased'){d.spec=d.spec||{};if(t.checked)d.spec.editSelf={};else delete d.spec.editSelf;renderBaseBuilder();return}
  if(t.id=='pd_b_crb'){d.spec.create.b=+t.value;d.spec.create.vals={};renderBaseBuilder();return}
  if(t.id=='pd_b_open'){d.spec.openNew=t.checked;return}
  if(t.dataset.pdCrk!=null){const vs=d.spec.create.vals,ks=Object.keys(vs),ok=ks[+t.dataset.pdCrk],val=vs[ok];delete vs[ok];vs[t.value]=val;renderBaseBuilder();return}
  if(t.dataset.pdEdk!=null){const vs=d.spec.editSelf,ks=Object.keys(vs),ok=ks[+t.dataset.pdEdk],val=vs[ok];delete vs[ok];vs[t.value]=val;renderBaseBuilder();return}
 }

 // Page Editor selects
 if(pgEd.id&&P_MAP[pgEd.id]){
  if(t.dataset.tbB!=null){const[path,ti]=t.dataset.tbB.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];tab.b=+t.value;tab.cols=[C.props(tab.b)[0]?C.props(tab.b)[0].name:'Название'];tab.group='';tab.customFilter=[];savePageMeta(p.id);renderPageBuilder();return}
  if(t.dataset.tbMode!=null){const[path,ti]=t.dataset.tbMode.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];tab.mode=t.value;if(tab.mode=='chart'&&!tab.chart)tab.chart={type:'bar',x:'',y:'',agg:'count'};savePageMeta(p.id);renderPageBuilder();return}
  if(t.dataset.chK!=null){const[path,ti,ck]=t.dataset.chK.split('|'),tab=getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti];tab.chart=tab.chart||{};tab.chart[ck]=ck=='max'?(+t.value||10):t.value;return}
  if(t.dataset.cfMode!=null){const[path,ti]=t.dataset.cfMode.split('|');getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti].customFilterMode=t.value;return}
  if(t.dataset.tbCol!=null){const[path,ti,nm]=t.dataset.tbCol.split('|'),tab=getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti],s=new Set(tab.cols||[]);t.checked?s.add(nm):s.delete(nm);tab.cols=[...s];return}
  if(t.dataset.tbQa!=null){const[path,ti]=t.dataset.tbQa.split('|');getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti].quickAdd=t.checked;return}
  if(t.dataset.tbK!=null){const[path,ti,k]=t.dataset.tbK.split('|'),tab=getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti];if(t.value)tab[k]=t.value;else delete tab[k];return}
  if(t.dataset.bkWkind!=null){const path=t.dataset.bkWkind,p=P_MAP[pgEd.id];getBlockAtPath(p,path).kind=t.value;savePageMeta(p.id);renderPageBuilder();refreshMain();return}
  if(t.dataset.bkK!=null){const[path,k]=t.dataset.bkK.split('|');getBlockAtPath(P_MAP[pgEd.id],path)[k]=t.value;return}
  if(t.dataset.cfK!=null){const[path,ti,ri,k]=t.dataset.cfK.split('|');getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti].customFilter[+ri][k]=t.value;return}
 }

 // Standard runtime selects/checkboxes
 if(t.id=='ap_glass'){APP_CFG.glassCards=t.checked;applyBg();return}
 if(t.id=='bmode'){st.bmode=t.value;renderBase();return}
 if(t.id=='tpl_sel'&&t.value!==''){const r=C.DB.rec[st.open],tp=(C.base(r.b).templates||[])[+t.value];if(tp){C.snap('Шаблон «'+tp.name+'»');const res=applyLiveTemplate(r,tp,{save:true});toast('Применён шаблон: '+tp.name+(res.children?' (+'+res.children+' подзадач)':''),'ok');all()}return}
 if(t.id=='file'){
  const fl=t.files[0];if(!fl)return;
  fl.text().then(async s=>{
   let j=JSON.parse(s);
   j=await V64.decryptIfEncrypted(j);
   if(!j||typeof j!='object'||(!j.rec&&!j.del))throw Error('Файл не похож на резервную копию Life OS');
   V64.openImportPreviewModal(fl.name,j,{...V6API,applyMeta});
  }).catch(err=>toast('Ошибка импорта: '+err.message,'err'));t.value='';return;
 }
 if(t.dataset.chk){const[id,nm]=t.dataset.chk.split('|'),rec=C.DB.rec[id];if(rec){C.setv(rec,nm,t.checked);renderMainOnly(st.open!==id)}return}
 const r=C.DB.rec[st.open];if(!r||r.b<=0)return;
 if(t.dataset.p!=null){const d=C.pdef(r.b,t.dataset.p);if(d&&(['SELECT'].includes(t.tagName)||t.type=='checkbox')){C.setv(r,d.name,t.type=='checkbox'?t.checked:t.value);all()}}
 else if(t.dataset.m){const n=t.dataset.m,a=new Set(r.v[n]||[]);t.checked?a.add(t.value):a.delete(t.value);C.setv(r,n,[...a]);renderMainOnly(false)}
 else if(t.dataset.dp){setDate(r,t.dataset.dp);renderMainOnly(false)}
 else if(t.dataset.rl&&t.value){const n=t.dataset.rl;C.setv(r,n,[...(r.v[n]||[]),t.value]);renderMainOnly(false)}
});

document.addEventListener('keydown',e=>{
 const tag=(document.activeElement&&document.activeElement.tagName)||'';
 const inInput=['INPUT','TEXTAREA','SELECT'].includes(tag);
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=='k'){if(document.activeElement&&(document.activeElement.id=='rb_ta'||(document.activeElement.closest&&document.activeElement.closest('#be_wrap'))))return;e.preventDefault();openQuickFind();return}
 if(!inInput&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=='z'){
  e.preventDefault();
  const l=e.shiftKey?C.redo():C.undo();
  if(l){applyMeta();toast((e.shiftKey?'↪ Повторено':'↩ Отменено: '+l),'ok');all()}
  return;
 }
 if(e.key=='Escape'){
  if(($('#ai-drawer')&&$('#ai-drawer').classList.contains('on'))||($('#pres-ov')&&$('#pres-ov').classList.contains('on'))||($('#focus-ov')&&$('#focus-ov').classList.contains('on'))||($('#ap-studio')&&$('#ap-studio').classList.contains('on'))||($('#v6modal')&&$('#v6modal').classList.contains('on')))return;
  const pgPan=$('#pgPanel');if(pgPan&&!pgPan.hidden){pgPan.hidden=true;return}
  for(const mid of ['#qfmodal','#csvmodal','#trashmodal','#bmodal','#pmodal','#amodel','#smodal']){
   if($(mid)&&$(mid).classList.contains('on')){
    if(mid=='#pmodal'&&pgEd.id&&P_MAP[pgEd.id]){savePageMeta(pgEd.id);applyMeta();$(mid).className='modal';if($('#amodel').classList.contains('on'))renderAppBuilder();all();return}
    $(mid).className='modal';return;
   }
  }
  if(st.open){st.open=null;panel()}
 }
});

function idb(){return new Promise((ok,no)=>{
 const q=indexedDB.open('lifeos',4);
 q.onupgradeneeded=()=>{
  const d=q.result;
  if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');
  if(!d.objectStoreNames.contains('ops')){
   const os=d.createObjectStore('ops',{keyPath:'opId'});
   os.createIndex('by_status','status',{unique:false});
   os.createIndex('by_ts','createdAt',{unique:false});
  }
  if(!d.objectStoreNames.contains('media_meta')){
   const mm=d.createObjectStore('media_meta',{keyPath:'mediaId'});
   mm.createIndex('by_album','album',{unique:false});
   mm.createIndex('by_fileId','fileId',{unique:false});
   mm.createIndex('by_hash','checksum',{unique:false});
  }
  if(!d.objectStoreNames.contains('media_cache')){
   const mc=d.createObjectStore('media_cache',{keyPath:'key'});
   mc.createIndex('by_lastUsed','lastUsed',{unique:false});
  }
  if(!d.objectStoreNames.contains('records')){
   const rs=d.createObjectStore('records',{keyPath:'id'});
   rs.createIndex('by_b','b',{unique:false});
  }
  if(!d.objectStoreNames.contains('tombstones'))d.createObjectStore('tombstones',{keyPath:'id'});
  if(!d.objectStoreNames.contains('dirty_ids'))d.createObjectStore('dirty_ids',{keyPath:'id'});
  if(!d.objectStoreNames.contains('checkpoints'))d.createObjectStore('checkpoints',{keyPath:'key'});
 };
 q.onsuccess=()=>ok(q.result);q.onerror=no;
})}
const _CP_CACHE=new Map();
function _putCheckpointAsync(key,recMap){
 const snap={};Object.keys(recMap||{}).forEach(id=>{const r=recMap[id];if(!r)return;const c=Object.assign({},r);if(c.v&&c.v._hist){const v2=Object.assign({},c.v);delete v2._hist;c.v=v2;}snap[id]=c;});
 _CP_CACHE.set(key,snap);
 if(_CP_CACHE.size>6){const first=_CP_CACHE.keys().next().value;_CP_CACHE.delete(first);}
 idb().then(d=>{const tx=d.transaction('checkpoints','readwrite');tx.objectStore('checkpoints').put({key,ts:Date.now(),rec:snap});}).catch(()=>{});
}
function _dropCheckpointAsync(key){
 _CP_CACHE.delete(key);
 idb().then(d=>{const tx=d.transaction('checkpoints','readwrite');tx.objectStore('checkpoints').delete(key);}).catch(()=>{});
}
async function idbApplyDeltaBatch(batch){
 const d=await idb();
 return new Promise((ok,no)=>{
  const tx=d.transaction(['records','tombstones','dirty_ids'],'readwrite');
  const rs=tx.objectStore('records'),ts=tx.objectStore('tombstones'),ds=tx.objectStore('dirty_ids');
  (batch.putRecs||[]).forEach(r=>rs.put(r));
  (batch.delRecIds||[]).forEach(id=>rs.delete(id));
  (batch.putDels||[]).forEach(x=>ts.put(x));
  (batch.delTombIds||[]).forEach(id=>ts.delete(id));
  (batch.putDirty||[]).forEach(x=>ds.put(x));
  (batch.delDirty||[]).forEach(id=>ds.delete(id));
  tx.oncomplete=()=>ok(true);
  tx.onerror=()=>no(tx.error||Error('IDB write error'));
  tx.onabort=()=>no(tx.error||Error('IDB tx aborted'));
 });
}
async function idbApplyDelta(dlt){
 const CH=400;
 const maxLen=Math.max(dlt.putRecs.length,dlt.delRecIds.length,dlt.putDels.length,dlt.delTombIds.length,dlt.putDirty.length,dlt.delDirty.length);
 if(maxLen<=CH)return idbApplyDeltaBatch(dlt);
 for(let off=0;off<maxLen;off+=CH){
  await idbApplyDeltaBatch({
   putRecs:dlt.putRecs.slice(off,off+CH),
   delRecIds:dlt.delRecIds.slice(off,off+CH),
   putDels:dlt.putDels.slice(off,off+CH),
   delTombIds:dlt.delTombIds.slice(off,off+CH),
   putDirty:dlt.putDirty.slice(off,off+CH),
   delDirty:dlt.delDirty.slice(off,off+CH)
  });
 }
 return true;
}
async function idbLoadAllV4(){
 const d=await idb();
 return new Promise((ok,no)=>{
  const tx=d.transaction(['records','tombstones','dirty_ids'],'readonly');
  const q1=tx.objectStore('records').getAll();
  const q2=tx.objectStore('tombstones').getAll();
  const q3=tx.objectStore('dirty_ids').getAll();
  let rArr=[],dArr=[],diArr=[];
  q1.onsuccess=()=>{rArr=q1.result||[];};
  q2.onsuccess=()=>{dArr=q2.result||[];};
  q3.onsuccess=()=>{diArr=q3.result||[];};
  tx.oncomplete=()=>{
   const rec={},del={},dirty={};
   rArr.forEach(r=>{if(r&&r.id)rec[r.id]=r;});
   dArr.forEach(x=>{if(x&&x.id)del[x.id]=x.ts;});
   diArr.forEach(x=>{if(x&&x.id)dirty[x.id]=1;});
   ok({rec,del,dirty,count:rArr.length});
  };
  tx.onerror=()=>no(tx.error||Error('IDB v4 read error'));
 });
}
async function idbReadSubsetV4(changedIds,deletedIds){
 const d=await idb();
 return new Promise((ok,no)=>{
  const tx=d.transaction(['records','tombstones'],'readonly');
  const rs=tx.objectStore('records'),ts=tx.objectStore('tombstones');
  const recs=[],tombMap={};
  changedIds.forEach(id=>{const q=rs.get(id);q.onsuccess=()=>{if(q.result)recs.push(q.result);};});
  deletedIds.forEach(id=>{const q=ts.get(id);q.onsuccess=()=>{if(q.result)tombMap[id]=q.result.ts;};});
  tx.oncomplete=()=>ok({recs,tombMap});
  tx.onerror=()=>no(tx.error||Error('IDB v4 subset read error'));
 });
}
let SYNC_OPS_CACHE=[];
async function idbPutOp(op){
 try{
  const d=await idb();
  await new Promise((ok,no)=>{const tx=d.transaction('ops','readwrite');tx.objectStore('ops').put(op);tx.oncomplete=()=>ok(true);tx.onerror=()=>no(tx.error);});
  const i=SYNC_OPS_CACHE.findIndex(x=>x.opId===op.opId);
  if(i>=0)SYNC_OPS_CACHE[i]=op;else SYNC_OPS_CACHE.unshift(op);
  if(SYNC_OPS_CACHE.length>40)SYNC_OPS_CACHE.length=40;
 }catch(e){}
}
async function idbLoadOps(){
 try{
  const d=await idb();
  const arr=await new Promise(ok=>{const q=d.transaction('ops','readonly').objectStore('ops').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([]);});
  SYNC_OPS_CACHE=arr.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).slice(0,40);
 }catch(e){}
}
async function idbSet(k,v){
 const d=await idb();
 return new Promise((ok,no)=>{
  const tx=d.transaction('kv','readwrite');
  tx.objectStore('kv').put(v,k);
  tx.oncomplete=()=>ok(true);
  tx.onerror=()=>no(tx.error||Error('IDB write error'));
  tx.onabort=()=>no(tx.error||Error('IDB tx aborted'));
 });
}
async function idbGet(k){const d=await idb();return new Promise(ok=>{const q=d.transaction('kv','readonly').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result)})}
Promise.all([idbGet('idb_v4_migrated'),idbGet('db'),idbGet('hist'),idbGet('audit'),idbGet('conflicts'),idbGet('notifs')]).then(async([migFlag,legacyS,hs,as,cs,ns])=>{
 try{
  const v4=await idbLoadAllV4();
  if(!migFlag&&v4.count===0&&legacyS){
   const j=JSON.parse(legacyS);
   C.DB.rec=j.rec||{};C.DB.del=j.del||{};C.DB.dirty=j.dirty||{};
   await idbSet('legacy_db_backup_v3',legacyS);
   const dlt=SaveMgr._computeDelta();
   await idbApplyDelta(dlt);
   await idbSet('idb_v4_migrated',String(Date.now()));
   SaveMgr.prime(C.DB);
  }else{
   C.DB.rec=v4.rec||{};C.DB.del=v4.del||{};C.DB.dirty=v4.dirty||{};
   if(!migFlag)await idbSet('idb_v4_migrated',String(Date.now()));
   SaveMgr.prime(C.DB);
  }
 }catch(e){
  if(legacyS)try{const j=JSON.parse(legacyS);C.DB.rec=j.rec||{};C.DB.del=j.del||{};C.DB.dirty=j.dirty||{};}catch(e2){}
 }
 if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().catch(()=>{});}
 if(hs)try{const hj=JSON.parse(hs);if(Array.isArray(hj.undo))C.HIST.undo=hj.undo.slice(-C.HIST.max);if(Array.isArray(hj.redo))C.HIST.redo=hj.redo.slice(-C.HIST.max);}catch(e){}
 if(as)try{V64.loadAuditLog(JSON.parse(as));}catch(e){}
 if(cs)try{PRO.loadConflicts(JSON.parse(cs));}catch(e){}
 if(ns)try{PRO.loadNotifs(JSON.parse(ns));}catch(e){}
 await idbLoadOps();
 await PRO.runSafeMigrations(idbGet,idbSet,C);
 applyMeta();
 await _loadPendingChunks();
 _initMediaMetaSync();
 if(window.MEDIA_LIB&&APP_CFG&&APP_CFG.oauthClientId&&MEDIA_LIB.registerClientId)MEDIA_LIB.registerClientId(APP_CFG.oauthClientId);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&window.MEDIA_LIB&&APP_CFG&&APP_CFG.oauthClientId&&MEDIA_LIB.ensureFreshToken)MEDIA_LIB.ensureFreshToken(APP_CFG).catch(()=>{});});
 try{await syncMediaMetaBidirectional();}catch(e){}
 try{ensureTodayRecords();}catch(e){}
 PRO.scanAndGenerateNotifs(C,APP_CFG,st,title);
 all();
 try{const sp=new URLSearchParams(location.search||''),qIn=(sp.get('inbox')||'').trim(),qTk=(sp.get('task')||'').trim(),qEx=(sp.get('expense')||'').trim();let did=false;if(qIn){C.create(6,{'Название':qIn,'Статус':'Новое','Тип':'Задача'});did=true;}if(qTk){const dt=(sp.get('date')||'').trim()||todayISO();C.create(1,{'Название':qTk,'Тип':'Задача','Статус':'Не начато','Дата':{s:dt,e:null}});did=true;}if(qEx){const sum=parseFloat((sp.get('sum')||'0').replace(',','.'))||0;C.create(11,{'Название':qEx,'Тип операции':'Расход','Статус':'Проведено','Сумма':sum,'Дата':{s:nowISO(),e:null}});did=true;}const clipUrl=(sp.get('clip_url')||sp.get('share_url')||'').trim(),clipTitle=(sp.get('clip_title')||sp.get('share_title')||'').trim(),clipText=(sp.get('clip_text')||sp.get('share_text')||'').trim();if(clipUrl||clipText||clipTitle){const ttl=clipTitle||(clipUrl?clipUrl.replace(/^https?:\/\//,'').slice(0,60):clipText.slice(0,60))||'Clipped',body=[clipTitle?'Источник: '+clipTitle:'',clipUrl?'URL: '+clipUrl:'',clipText].filter(Boolean).join('\n');C.create(6,{'Название':ttl,'Статус':'Новое','Тип':'Ссылка',_body:body});did=true;}if(did){all();save();toast('⚡ Добавлено из Команды iOS / Share Sheet','ok');try{history.replaceState(null,'',location.pathname+(location.hash||''));}catch(e){}}}catch(e){}
 syncNow(true,false);
});

// === GOOGLE APPS SCRIPT SYNC ===
const SKEY='lifeos_gas_cfg';
const META_BASE_NAMES={'-1':'_SCHEMA_BASE','-2':'_SCHEMA_PAGE','-3':'_APP_CFG','-4':'_CHILD_VIEWS','-5':'_AUTOMATIONS','-6':'_SYNCED_BLOCKS','-7':'_RECURRING','-8':'_PLAN_META','-9':'_BODY_CHUNK','-10':'_MEDIA_META'};
let syncState={status:'',text:'Локально'},syncBusy=false,syncQueued=false;
let syncRetryCount=0,syncRetryTimer=null,_pendingSyncOp=null,_chunkRetryDone=false;
let _pendingChunks={};
const _rejectedSyncIds=new Map();
async function _loadPendingChunks(){
 try{const s=await idbGet('pending_chunks');if(s)_pendingChunks=JSON.parse(s)||{};}catch(e){_pendingChunks={};}
}
async function _savePendingChunks(){
 try{await idbSet('pending_chunks',JSON.stringify(_pendingChunks));}catch(e){}
}
function _splitBodyIntoChunks(bodyStr,maxJsonLen=36000){
 const parts=[],len=bodyStr.length;
 let pos=0;
 while(pos<len){
  let lo=1,hi=Math.min(len-pos,maxJsonLen-2),best=1;
  if(JSON.stringify(bodyStr.slice(pos,pos+hi)).length<=maxJsonLen){
   best=hi;
  }else{
   while(lo<=hi){
    const mid=(lo+hi)>>1;
    let cut=pos+mid;
    if(cut<len){const cc=bodyStr.charCodeAt(cut-1);if(cc>=0xD800&&cc<=0xDBFF)cut--;}
    if(cut<=pos){cut=Math.min(len,pos+2);}
    if(JSON.stringify(bodyStr.slice(pos,cut)).length<=maxJsonLen){best=cut-pos;lo=mid+1;}
    else hi=mid-1;
   }
  }
  let end=pos+best;
  if(end<len){const cc=bodyStr.charCodeAt(end-1);if(cc>=0xD800&&cc<=0xDBFF&&end-1>pos)end--;}
  parts.push(bodyStr.slice(pos,end));
  pos=end;
 }
 return parts;
}
function _prepareRecordPush(rec){
 const baseName=rec.b<0?(rec._metaBase||META_BASE_NAMES[String(rec.b)]||'_META'):(C.base(rec.b)?C.base(rec.b).name:'');
 const recTitle=rec.b<0?_metaTitleOf(rec.id,rec.b,rec):title(rec);
 const outV=Object.assign({},rec.v||{});
 if(Array.isArray(outV._hist))outV._hist=outV._hist.slice();
 if(outV&&typeof outV=='object')V64.sanitizeRecordV(outV);
 const chunkItems=[];
 if(rec.b>0&&typeof outV._body==='string'&&outV._body.length>0&&JSON.stringify(outV).length>44000){
  const fullBody=outV._body;
  const parts=_splitBodyIntoChunks(fullBody,36000);
  outV._body='';
  outV._bodyChunks={n:parts.length,e:rec.e,len:fullBody.length};
  for(let i=0;i<parts.length;i++){
   chunkItems.push({
    id:'__chunk_'+rec.id+'_'+i,b:-9,base_name:'_BODY_CHUNK',
    title:rec.id+' ['+(i+1)+'/'+parts.length+']',
    v:{p:rec.id,i,n:parts.length,rev:rec.e,t:parts[i]},
    c:rec.c,e:rec.e,deleted:false
   });
  }
  V64.sanitizeRecordV(outV);
 }
 return{
  parentItem:{id:rec.id,b:rec.b,base_name:baseName,title:recTitle,v:outV,c:rec.c,e:rec.e,deleted:false},
  chunkItems
 };
}
let _mediaHookReady=false;
function _initMediaMetaSync(){
 if(_mediaHookReady||!window.MEDIA_LIB||!MEDIA_LIB.setMetaSyncHook)return;
 _mediaHookReady=true;
 MEDIA_LIB.setMetaSyncHook((action,payload)=>{
  if(action==='put'&&payload&&payload.mediaId&&payload.fileId){
   C.setMeta('__meta_media_'+payload.mediaId,-10,'_MEDIA_META',payload.filename||payload.mediaId,payload,{noSnap:true});
   save();
  }else if(action==='del'&&payload){
   const mid='__meta_media_'+payload;
   if(C.DB.rec[mid]){C.delMeta(mid);save();}
  }
 });
}
async function syncMediaMetaBidirectional(){
 if(!window.MEDIA_LIB||!MEDIA_LIB.applyRemoteMediaMeta)return{pushed:0,pulled:0};
 const remoteItems=[],remoteDelIds=[];
 Object.entries(C.DB.rec||{}).forEach(([id,r])=>{
  if(r&&r.b===-10&&r.v&&r.v.mediaId)remoteItems.push(r.v);
 });
 Object.keys(C.DB.del||{}).forEach(id=>{
  if(id.startsWith('__meta_media_'))remoteDelIds.push(id.slice('__meta_media_'.length));
 });
 let pulled=0;
 if(remoteItems.length||remoteDelIds.length){
  const res=await MEDIA_LIB.applyRemoteMediaMeta(remoteItems,remoteDelIds);
  pulled=(res&&res.updated)||0;
 }
 const localItems=await MEDIA_LIB.metaGetAll();
 let pushed=0;
 for(const it of localItems){
  if(!it||!it.mediaId||!it.fileId)continue;
  const rid='__meta_media_'+it.mediaId;
  const delTs=C.DB.del[rid]||0;
  const locUpd=Number(it.updatedAt)||Number(it.createdAt)||0;
  if(delTs&&delTs>locUpd)continue;
  const cur=C.DB.rec[rid];
  const curUpd=cur&&cur.v?(Number(cur.v.updatedAt)||Number(cur.v.createdAt)||0):0;
  if(!cur||locUpd>curUpd){
   const compact=Object.assign({},it);delete compact.thumbDataUrl;
   C.setMeta(rid,-10,'_MEDIA_META',it.filename||it.mediaId,compact,{noSnap:true});
   pushed++;
  }
 }
 if(pushed>0)save();
 if(pulled>0&&window.MEDIA_LIB)MEDIA_LIB.hydrateMediaNodes(APP_CFG);
 return{pushed,pulled};
}
function _metaTitleOf(id,b,loc){
 if(loc&&loc._metaTitle)return loc._metaTitle;
 return id;
}
function _eligibleDirtyIds(){
 return Object.keys(C.DB.dirty||{}).filter(id=>{
  if(!_rejectedSyncIds.has(id))return true;
  const curE=C.DB.rec[id]?C.DB.rec[id].e:(C.DB.del[id]||0);
  if(curE>_rejectedSyncIds.get(id)){_rejectedSyncIds.delete(id);return true;}
  return false;
 });
}
function _syncPayloadSig(push){
 return push.map(p=>p.id+':'+(p.deleted?'D':'U')+':'+p.e).sort().join('|');
}
function _obfGas(s){try{const x=String(s||''),k='lifeos_gas_v6';let o='';for(let i=0;i<x.length;i++)o+=String.fromCharCode(x.charCodeAt(i)^k.charCodeAt(i%k.length));return'enc1:'+btoa(unescape(encodeURIComponent(o)));}catch(e){return String(s||'');}}
function _deobfGas(s){try{const raw=String(s||'');if(!raw.startsWith('enc1:'))return raw;const d=decodeURIComponent(escape(atob(raw.slice(5)))),k='lifeos_gas_v6';let o='';for(let i=0;i<d.length;i++)o+=String.fromCharCode(d.charCodeAt(i)^k.charCodeAt(i%k.length));return o;}catch(e){return raw;}}
function getCfg(){try{const j=JSON.parse(localStorage.getItem(SKEY)||'{}');if(j&&j.token)j.token=_deobfGas(j.token);return j||{};}catch(e){return{};}}
function setCfg(c){const copy=Object.assign({},c||{});if(copy.token)copy.token=_obfGas(copy.token);localStorage.setItem(SKEY,JSON.stringify(copy));}
function setSyncUI(cls,txt){syncState={status:cls,text:txt};const d=$('#sdot'),t=$('#stxt');if(d)d.className='sdot '+cls;if(t)t.textContent=txt}

async function syncNow(silent,pushAll){
 const cfg=getCfg();if(!cfg.url||!cfg.token){setSyncUI('','Локально');return}
 if(!silent){syncRetryCount=0;if(syncRetryTimer){clearTimeout(syncRetryTimer);syncRetryTimer=null;}}
 if(!navigator.onLine){
  syncQueued=false;
  if(syncRetryTimer){clearTimeout(syncRetryTimer);syncRetryTimer=null;}
  setSyncUI('','Офлайн (в очереди: '+Object.keys(C.DB.dirty||{}).length+')');
  return;
 }
 if(syncBusy){syncQueued=true;return}
 syncBusy=true;setSyncUI('busy','Синхронизация…');
 let failed=false,offlineAbort=false,opRec=null;
 try{
  const ids=pushAll?[...new Set([...Object.keys(C.DB.rec),...Object.keys(C.DB.del),...Object.keys(C.DB.dirty||{})])]:_eligibleDirtyIds();
  const sentTimes={};
  const chunksOfParent={};
  const push=[];
  ids.forEach(id=>{
   const rec=C.DB.rec[id];
   if(rec){
    sentTimes[id]=rec.e;
    const prep=_prepareRecordPush(rec);
    if(prep.chunkItems.length){
     chunksOfParent[id]=prep.chunkItems.map(c=>c.id);
     prep.chunkItems.forEach(ci=>{sentTimes[ci.id]=ci.e;push.push(ci);});
    }
    push.push(prep.parentItem);
   }else{
    const dt=C.DB.del[id]||Date.now();sentTimes[id]=dt;
    push.push({id,b:0,base_name:'',title:'',v:{},c:0,e:dt,deleted:true});
   }
  });
  const syncKey='lifeos_last_sync_'+(cfg.url||'').slice(-16);
  const lastSyncTs=(!pushAll&&Object.keys(C.DB.rec).length>0)?(Number(localStorage.getItem(syncKey))||0):0;
  if(!navigator.onLine){
   offlineAbort=true;
   setSyncUI('','Офлайн (в очереди: '+Object.keys(C.DB.dirty||{}).length+')');
   return;
  }
  const sig=_syncPayloadSig(push);
  let opId;
  if(push.length&&_pendingSyncOp&&_pendingSyncOp.sig===sig){
   opId=_pendingSyncOp.opId;
   _pendingSyncOp.attempts=(_pendingSyncOp.attempts||1)+1;
  }else{
   opId='op_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
   if(push.length)_pendingSyncOp={opId,sig,attempts:1};
  }
  opRec={opId,type:'sync_push',count:push.length,createdAt:Date.now(),status:'pending',attempts:(_pendingSyncOp&&_pendingSyncOp.attempts)||1,lastError:''};
  if(push.length)idbPutOp(opRec);
  const res=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:cfg.token,opId,push,since:lastSyncTs,full:!!pushAll})});
  const text=await res.text();
  let j;try{j=JSON.parse(text)}catch(e){throw Error('Ответ не JSON (проверь доступ «Все» в Apps Script)')}
  if(!j.ok)throw Error(j.error||'Ошибка синхронизации');
  syncRetryCount=0;
  if(syncRetryTimer){clearTimeout(syncRetryTimer);syncRetryTimer=null;}
  _pendingSyncOp=null;
  const rejectedSet=new Set(Array.isArray(j.rejectedIds)?j.rejectedIds:[]);
  const dirtyBefore=new Set(Object.keys(C.DB.dirty||{}));
  ids.forEach(id=>{
   const chIds=chunksOfParent[id]||[];
   if(rejectedSet.has(id)||chIds.some(cid=>rejectedSet.has(cid))){_rejectedSyncIds.set(id,sentTimes[id]||Date.now());return;}
   const curE=C.DB.rec[id]?C.DB.rec[id].e:(C.DB.del[id]||0);
   if(curE<=sentTimes[id]){delete C.DB.dirty[id];_rejectedSyncIds.delete(id);}
  });
  const remoteAll=j.records||[];
  const chunkRows=[],regularRows=[];
  remoteAll.forEach(row=>{
   if(!row||!row.id)return;
   if(Number(row.b)===-9||String(row.id).startsWith('__chunk_'))chunkRows.push(row);
   else regularRows.push(row);
  });
  let pendingChunksDirty=false;
  const incomingChunks={};
  chunkRows.forEach(cr=>{
   const m=/^__chunk_(.+)_(\d+)$/.exec(cr.id);
   const pid=(cr.v&&cr.v.p)||(m&&m[1])||'';
   const idx=(cr.v&&typeof cr.v.i==='number')?cr.v.i:(m?Number(m[2]):-1);
   if(!pid||idx<0)return;
   if(cr.deleted){
    if(_pendingChunks[pid]&&_pendingChunks[pid][idx]){delete _pendingChunks[pid][idx];pendingChunksDirty=true;}
    return;
   }
   if(cr.v&&typeof cr.v.t==='string'){
    (incomingChunks[pid]=incomingChunks[pid]||{})[idx]={rev:cr.v.rev,t:cr.v.t,e:cr.e};
   }
  });
  const srvConflicts=Array.isArray(j.conflicts)?j.conflicts:[];
  const localBefore={};
  regularRows.forEach(row=>{if(row&&row.id&&C.DB.rec[row.id])localBefore[row.id]=clone(C.DB.rec[row.id]);});
  srvConflicts.forEach(cf=>{if(cf&&cf.id&&!localBefore[cf.id]&&C.DB.rec[cf.id])localBefore[cf.id]=clone(C.DB.rec[cf.id]);});
  const recordedConflicts=new Set();
  const incompleteParents=[];
  const mediaMetaUpdates=[],mediaMetaDeletes=[];
  let changed=false,metaChanged=false,conflictCnt=0;
  regularRows.forEach(row=>{
   if(!row.deleted&&row.v&&row.v._bodyChunks&&Number(row.v._bodyChunks.n)>0){
    const bc=row.v._bodyChunks,n=Number(bc.n),wantRev=bc.e;
    const cmap=incomingChunks[row.id]||{},pmap=_pendingChunks[row.id]||{};
    const parts=[];let complete=true;
    for(let i=0;i<n;i++){
     const ch=cmap[i]||pmap[i];
     if(!ch||typeof ch.t!=='string'||(wantRev!=null&&ch.rev!=null&&ch.rev!==wantRev)){complete=false;break;}
     parts.push(ch.t);
    }
    if(complete){
     row.v._body=parts.join('');
     delete row.v._bodyChunks;
     if(_pendingChunks[row.id]){delete _pendingChunks[row.id];pendingChunksDirty=true;}
    }else{
     _pendingChunks[row.id]=Object.assign({},pmap,cmap);
     pendingChunksDirty=true;
     incompleteParents.push(row.id);
     return; // не перезаписываем локальный полный _body неполным снимком
    }
   }else if(_pendingChunks[row.id]){
    delete _pendingChunks[row.id];pendingChunksDirty=true;
   }
   const nb=Number(row.b);
   const isMediaMeta=(nb===-10)||String(row.id).startsWith('__meta_media_');
   const isMeta=(nb<0)||String(row.id).startsWith('__meta_');
   const loc=C.DB.rec[row.id],ldel=C.DB.del[row.id]||0,locE=loc?loc.e:ldel;
   if(row.id in sentTimes&&loc&&loc.e>sentTimes[row.id]){loc.e=Math.max(Date.now(),row.e+1);return}
   if(isMediaMeta){
    const locUpd=loc&&loc.v?(Number(loc.v.updatedAt)||Number(loc.e)||0):ldel;
    const remUpd=row.v?(Number(row.v.updatedAt)||Number(row.e)||0):(Number(row.e)||0);
    if(row.e>locE||remUpd>locUpd){
     if(row.deleted){
      if(loc){delete C.DB.rec[row.id];changed=true;}
      C.DB.del[row.id]=row.e;if(C.touchRev)C.touchRev(row.id);
      mediaMetaDeletes.push(row.id.slice('__meta_media_'.length));
     }else{
      const newRec={id:row.id,b:-10,v:row.v||{},c:row.c,e:row.e,_metaBase:'_MEDIA_META',_metaTitle:(loc&&loc._metaTitle)||row.title||(row.v&&row.v.filename)||row.id};
      C.DB.rec[row.id]=newRec;delete C.DB.del[row.id];if(C.touchRev)C.touchRev(row.id);changed=true;
      if(newRec.v&&newRec.v.mediaId)mediaMetaUpdates.push(newRec.v);
     }
    }
    return;
   }
   if(row.e>locE){
    if(loc&&dirtyBefore.has(row.id)&&JSON.stringify(loc.v)!==JSON.stringify(row.v||{})){
     const localSnap=localBefore[row.id]||clone(loc);
     const lv=localSnap.v||{},rv=row.v||{};
     const allKeys=new Set([...Object.keys(lv),...Object.keys(rv)].filter(k=>k!='_hist'&&k!='_bodyChunks'));
     const sameKeyCollisions=[];
     allKeys.forEach(k=>{if(JSON.stringify(lv[k])!==JSON.stringify(rv[k]))sameKeyCollisions.push(k);});
     const canFieldMerge=!isMeta&&!row.deleted&&sameKeyCollisions.length===0;
     if(canFieldMerge){
      row.v=Object.assign({},lv,rv);
      if(lv._body&&(!rv._body||rv._body.length<lv._body.length))row.v._body=lv._body;
     }else{
      conflictCnt++;
      const lbl=isMeta?_metaTitleOf(loc.id,loc.b,loc):title(loc);
      PRO.recordConflict(localSnap,row,lbl);
      recordedConflicts.add(row.id);
      V64.pushAudit({type:'conflict',b:loc.b,recId:loc.id,recTitle:lbl,field:'Синхронизация',before:'Локальная версия',after:'Серверная версия',snapBefore:localSnap});
      if(!isMeta&&!row.deleted&&row.v){
       const h=Array.isArray(row.v._hist)?row.v._hist.slice():[];
       const lClean={};Object.keys(lv).forEach(k=>{if(k!='_hist')lClean[k]=lv[k]});
       h.unshift({ts:loc.e||Date.now(),v:lClean});if(h.length>15)h.length=15;
       row.v._hist=h;V64.sanitizeRecordV(row.v);
      }
     }
    }
    if(row.deleted){if(loc){delete C.DB.rec[row.id];changed=true;if(isMeta)metaChanged=true}C.DB.del[row.id]=row.e;if(C.touchRev)C.touchRev(row.id)}
    else{
     const newRec={id:row.id,b:nb,v:row.v||{},c:row.c,e:row.e};
     if(isMeta){
      newRec._metaBase=(loc&&loc._metaBase)||row.base_name||META_BASE_NAMES[String(nb)]||'_META';
      newRec._metaTitle=(loc&&loc._metaTitle)||row.title||row.id;
     }
     C.DB.rec[row.id]=newRec;delete C.DB.del[row.id];if(C.touchRev)C.touchRev(row.id);changed=true;if(isMeta)metaChanged=true;
    }
   }
  });
  if(pendingChunksDirty)await _savePendingChunks();
  if(j.serverTime&&!incompleteParents.length)localStorage.setItem(syncKey,String(j.serverTime));
  if(push.length){opRec.status=rejectedSet.size?'error':'done';if(rejectedSet.size)opRec.lastError='Пропущено записей: '+rejectedSet.size;idbPutOp(opRec);}
  if(srvConflicts.length){
   srvConflicts.forEach(cf=>{
    if(cf&&cf.id&&cf.serverRec&&!recordedConflicts.has(cf.id)){
     const locSnap=localBefore[cf.id]||C.DB.rec[cf.id];
     if(locSnap){
      const lbl=locSnap.b<0?_metaTitleOf(locSnap.id,locSnap.b,locSnap):title(locSnap);
      PRO.recordConflict(locSnap,cf.serverRec,lbl);
      recordedConflicts.add(cf.id);
      conflictCnt++;
     }
    }
   });
  }
  if(rejectedSet.size){
   const errs=(Array.isArray(j.validationErrors)?j.validationErrors:[]).slice(0,3).join(' · ');
   PRO.pushNotif({cat:'sync',prio:'high',title:'Отклонены записи при синхр. ('+rejectedSet.size+')',body:(errs||('ID: '+[...rejectedSet].slice(0,5).join(', ')))+' — остальные данные синхронизированы',dedupKey:'rej:'+[...rejectedSet].sort().join(',')});
   if(!silent)toast('⚠️ Не отправлено записей: '+rejectedSet.size+' (проверь размер/данные; остальные синхронизированы)','err');
  }
  if(Array.isArray(j.corruptedIds)&&j.corruptedIds.length){
   PRO.pushNotif({cat:'sync',prio:'high',title:'Повреждённый JSON в Google Таблице ('+j.corruptedIds.length+')',body:'ID: '+j.corruptedIds.slice(0,5).join(', ')+' — локальные данные сохранены без перезаписи',dedupKey:'corr:'+j.corruptedIds.join(',')});
  }
  if(conflictCnt){
   PRO.pushNotif({cat:'sync',prio:'high',title:'Конфликт синхронизации ('+conflictCnt+')',body:'Открой «⚠️ Конфликты синхр.» для сравнения и выбора версии',dedupKey:'cf_sync:'+Date.now()});
   toast('⚠️ Конфликт синхронизации ('+conflictCnt+'): обе версии сохранены!','err');
  }
  if(metaChanged)applyMeta();
  const _mDates3=new Set(),_mDates4=new Set();
  C.list(3).forEach(r=>{const k=recDateKey(r);if(k)_mDates3.add(k);});
  C.list(4).forEach(r=>{const k=recDateKey(r);if(k)_mDates4.add(k);});
  let _mergedAny=false;
  _mDates3.forEach(k=>{if(C.list(3).filter(r=>recDateKey(r)==k).length>1){mergeTrackerRecords(3,k);_mergedAny=true;}});
  _mDates4.forEach(k=>{if(C.list(4).filter(r=>recDateKey(r)==k).length>1){mergeTrackerRecords(4,k);_mergedAny=true;}});
  if(_mergedAny)changed=true;
  if(incompleteParents.length){
   if(!pushAll&&!_chunkRetryDone){
    _chunkRetryDone=true;
    setTimeout(()=>syncNow(true,true),1500);
   }else{
    PRO.pushNotif({cat:'sync',prio:'high',title:'Неполная загрузка длинных заметок ('+incompleteParents.length+')',body:'Не все части текста пришли с сервера; локальные тексты сохранены.',dedupKey:'chunk_inc:'+incompleteParents.sort().join(',')});
   }
  }else{_chunkRetryDone=false;}
  if(changed){
   C.inval();await persistLocal();side();refreshMain();
   const ae=document.activeElement;if(!ae||!$('#panel').contains(ae))panel();else refreshComputedInPanel();
  }else{await persistLocal()}
  if((mediaMetaUpdates.length||mediaMetaDeletes.length)&&window.MEDIA_LIB&&MEDIA_LIB.applyRemoteMediaMeta){
   try{
    await MEDIA_LIB.applyRemoteMediaMeta(mediaMetaUpdates,mediaMetaDeletes);
    MEDIA_LIB.hydrateMediaNodes(APP_CFG);
   }catch(e){}
  }
  const tm=new Date();
  setSyncUI(rejectedSet.size?'err':'ok',(rejectedSet.size?'Частично ':'Google ')+pad(tm.getHours())+':'+pad(tm.getMinutes()));
  if(!silent&&!rejectedSet.size){const msg='✅ Синхр. ок ('+userRecords().length+' зап.)';if($('#s_msg'))$('#s_msg').textContent=msg;toast(msg,'ok')}
 }catch(err){
  failed=true;
  syncRetryCount++;
  if(opRec&&opRec.count){opRec.status='error';opRec.lastError=String(err&&err.message||err);idbPutOp(opRec);}
  setSyncUI('err','Ошибка синхр.');if($('#s_msg'))$('#s_msg').textContent='⚠ '+err.message;if(!silent)toast('Ошибка синхр.: '+err.message,'err');
  if(navigator.onLine&&syncRetryCount<=5){
   const delay=Math.min(60000,1500*Math.pow(2,syncRetryCount-1));
   if(syncRetryTimer)clearTimeout(syncRetryTimer);
   syncRetryTimer=setTimeout(()=>{syncRetryTimer=null;syncNow(true,false);},delay);
  }
 }finally{
  syncBusy=false;
  if(!failed&&!offlineAbort&&navigator.onLine&&(syncQueued||_eligibleDirtyIds().length)){
   syncQueued=false;
   setTimeout(()=>syncNow(true,false),800);
  }else{
   syncQueued=false;
  }
 }
}

document.addEventListener('click',async e=>{
 const id=e.target.id;
 if(id=='sopen'){const cfg=getCfg();$('#g_url').value=cfg.url||'';$('#g_tok').value=cfg.token||'';$('#s_msg').textContent=cfg.url?('Подключено · записей: '+userRecords().length+' · не отправлено: '+Object.keys(C.DB.dirty).length):'Не подключено';$('#smodal').className='modal on'}
 else if(id=='g_close')$('#smodal').className='modal';
 else if(id=='g_out'){localStorage.removeItem(SKEY);setSyncUI('','Локально');$('#s_msg').textContent='Синхронизация отключена';toast('Отключено')}
 else if(id=='g_now'){await syncNow(false,true)}
 else if(id=='g_save'){
  const url=$('#g_url').value.trim(),token=$('#g_tok').value.trim();
  if(!url||!token){$('#s_msg').textContent='Заполни URL и пароль';return}
  const ok=await PRO.UIDialog.confirm('Подтверждение внешней передачи данных:\n• Что передаётся: '+Object.keys(C.DB.rec).length+' записей и настроек Life OS\n• Куда: твой скрипт Google Apps Script ('+url.slice(0,48)+'…)\n• Цель: двусторонняя синхронизация между твоими устройствами\n\nОтключить синхронизацию можно в любой момент.',{title:'🛡 Конфиденциальность передачи данных',okText:'Подключить и синхронизировать'});
  if(!ok)return;
  setCfg({url,token});$('#s_msg').textContent='Подключение…';await syncNow(false,true);
 }
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow(true,false)});
let _lastPollAt=0;
setInterval(()=>{
 if(document.visibilityState!=='visible'||!getCfg().url||syncBusy)return;
 const hasDirty=Object.keys(C.DB.dirty||{}).length>0;
 const interval=hasDirty?15000:60000;
 if(Date.now()-_lastPollAt>=interval){_lastPollAt=Date.now();syncNow(true,false);}
},15000);
setInterval(()=>{const n=new Date(),t=pad(n.getHours())+':'+pad(n.getMinutes());$$('[data-live-clock]').forEach(el=>el.textContent=t)},30000);


// =========================================================================
// LIFE OS v6 · UNIFIED EVENT WIRING & RUNTIME HOOKS
// =========================================================================
function recDateKey(r){
 if(!r||!r.v)return'';
 const dt=C.get(r,'Дата');
 if(dt instanceof Date&&!isNaN(dt.getTime()))return dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());
 const raw=r.v['Дата'];
 if(raw&&typeof raw=='object'&&raw.s)return String(raw.s).slice(0,10);
 if(typeof raw=='string'&&raw.length>=10)return raw.slice(0,10);
 const dday=String(r.v['Дата (День)']||'').trim();
 const m=dday.match(/^(\d{4}-\d{2}-\d{2})/);
 return m?m[1]:'';
}
function mergeTrackerRecords(bnum,dateISO){
 const matches=C.list(bnum).filter(r=>recDateKey(r)==dateISO);
 if(matches.length<=1)return matches[0]||null;
 matches.sort((a,b)=>(b.e||b.c||0)-(a.e||a.c||0)||String(a.id).localeCompare(String(b.id)));
 const keep=matches[0],dups=matches.slice(1);
 const bdef=C.base(bnum);
 const props=(bdef&&bdef.props)||[];
 dups.forEach(d=>{
  if(!d||!d.v)return;
  props.forEach(p=>{
   const k=p.name;
   if(p.type=='checkbox'){
    if(d.v[k]===true||keep.v[k]===true)keep.v[k]=true;
   }else if(p.type=='relation'){
    const a=Array.isArray(keep.v[k])?keep.v[k]:[];
    const b=Array.isArray(d.v[k])?d.v[k]:[];
    const merged=[...new Set([...a,...b])];
    if(merged.length)keep.v[k]=merged;
   }else if(p.type=='multi_select'){
    const a=Array.isArray(keep.v[k])?keep.v[k]:[];
    const b=Array.isArray(d.v[k])?d.v[k]:[];
    const merged=[...new Set([...a,...b])];
    if(merged.length)keep.v[k]=merged;
   }else{
    if((keep.v[k]==null||keep.v[k]==='')&&d.v[k]!=null&&d.v[k]!=='')keep.v[k]=d.v[k];
   }
  });
  if(d.v._body&&d.v._body!==keep.v._body){
   keep.v._body=keep.v._body? (keep.v._body+'\n\n---\n\n'+d.v._body) : d.v._body;
  }
  C.trash(d.id,{noSnap:true});
 });
 if(!keep.v['Дата'])keep.v['Дата']={s:dateISO,e:null};
 if(!keep.v['Дата (День)'])keep.v['Дата (День)']=dateISO;
 keep.e=Date.now();
 C.DB.dirty[keep.id]=1;
 if(C.touchRev)C.touchRev(keep.id);
 C.inval(bnum);
 return keep;
}
function ensureDayTracker(bnum,dateISO,extraVals){
 const key=dateISO||todayISO();
 const existing=mergeTrackerRecords(bnum,key);
 if(existing)return existing;
 const vals=Object.assign({'Дата (День)':key,'Дата':{s:key,e:null}},extraVals||{});
 return C.create(bnum,vals,{noSnap:true,silent:true});
}
function ensureTodayRecords(){
 const t=todayISO();
 const r3=ensureDayTracker(3,t);
 const r4=ensureDayTracker(4,t,{'Трекер дня':[r3.id]});
 const cur3=Array.isArray(r3.v['Духовная практика дня'])?r3.v['Духовная практика дня']:[];
 if(!cur3.includes(r4.id))C.setv(r3,'Духовная практика дня',[...new Set([...cur3,r4.id])],{noSnap:true});
 const cur4=Array.isArray(r4.v['Трекер дня'])?r4.v['Трекер дня']:[];
 if(!cur4.includes(r3.id))C.setv(r4,'Трекер дня',[...new Set([...cur4,r3.id])],{noSnap:true});
 return{r3,r4};
}

async function runServerAction(action,waitMsg){
 const cfg=getCfg();if(!cfg.url||!cfg.token){toast('Сначала подключи ☁️ Синхр. (Code-v6.4.js)','err');return;}
 toast(waitMsg||'Выполняю на сервере…');
 try{
  const res=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:cfg.token,action})});
  const j=JSON.parse(await res.text());
  if(!j.ok)throw Error(j.error||'Ошибка (обнови Code.gs до Code-v6.4.js)');
  if(action=='sync_calendar'){toast(`📅 Календарь «${j.calendar}»: +${j.pushed} отправлено, +${j.pulled} получено, ${j.updated} обн.`,'ok');await syncNow(true,false);}
  else if(action=='backup_drive'){toast(`💾 Бэкап ${j.fileName} (${j.records} зап.) сохранён на Google Диск`,'ok');}
  else toast('✅ Готово','ok');
 }catch(err){toast('⚠ '+err.message,'err');}
}

const V6API={
 C,LF,M,esc,title,all,save,toast,get PAGES(){return PAGES},get APP_CFG(){return APP_CFG},saveAppMeta,savePageMeta,
 ensureDay:ensureTodayRecords,runServerAction,
 openRec:(id)=>{st.open=id;panel();},
 THEMES,applyTheme,side,refreshMain,get st(){return st},
 goPage:(pid)=>{st.view='page';st.page=pid;all();},
 flushSave:()=>SaveMgr.flush(),
 getSaveStatus:()=>({state:SaveMgr.state,lastSaved:SaveMgr.lastSaved,lastError:SaveMgr.lastError}),
 getSyncInfo:()=>({status:syncState.status,text:syncState.text,queueLen:Object.keys(C.DB.dirty||{}).length}),
 getSyncOps:()=>SYNC_OPS_CACHE,
 resetLastSync:()=>{const cfg=getCfg();if(cfg.url)localStorage.removeItem('lifeos_last_sync_'+(cfg.url||'').slice(-16));_pendingSyncOp=null;_rejectedSyncIds.clear();_chunkRetryDone=false;syncRetryCount=0;},
 reconcileMediaMeta:()=>syncMediaMetaBidirectional(),
 exportPlanPhotos:()=>_exportPlanPhotosPayload(),
 importPlanPhotos:(m)=>_importPlanPhotosPayload(m),
 get RECUR_RULES(){return RECUR_RULES}
};

document.addEventListener('click',e=>{
 const t=e.target;
 const sh=t.closest('[data-sort]');
 if(sh&&e.shiftKey){
  e.stopImmediatePropagation();
  const[k,col]=sh.dataset.sort.split('|');
  let arr=Array.isArray(st.sort[k])?st.sort[k].slice():(st.sort[k]?[{col:st.sort[k].col,dir:st.sort[k].dir>0?'asc':'desc'}]:[]);
  const i=arr.findIndex(x=>x.col==col);
  if(i>=0){if(arr[i].dir=='asc')arr[i].dir='desc';else arr.splice(i,1);}
  else arr.push({col,dir:'asc'});
  st.sort[k]=arr.length?arr:null;refreshMain();return;
 }
 if(t.closest('[data-twrap]')){e.stopImmediatePropagation();const k=t.closest('[data-twrap]').dataset.twrap;st.tblWrap[k]=!st.tblWrap[k];refreshMain();return;}
 if(t.closest('[data-tfrz]')){e.stopImmediatePropagation();const k=t.closest('[data-tfrz]').dataset.tfrz;st.tblFreeze[k]=!st.tblFreeze[k];refreshMain();return;}
 if(t.closest('[data-subexp]')){e.stopImmediatePropagation();const id=t.closest('[data-subexp]').dataset.subexp;st.subExp[id]=!st.subExp[id];refreshMain();return;}
 if(t.closest('[data-subadd]')){
  e.stopImmediatePropagation();
  const pid=t.closest('[data-subadd]').dataset.subadd,par=C.DB.rec[pid];if(!par)return;
  (async()=>{
   const nm=await PRO.UIDialog.prompt('Название подэлемента для «'+title(par)+'»:',{title:'➕ Подэлемент',okText:'Создать'});if(!nm||!nm.trim())return;
   const tp=titleProp(par.b),v={_parent:pid};if(tp)v[tp.name]=nm.trim();
   if(C.pdef(par.b,'Статус'))v['Статус']='Не начато';
   if(par.b==1){v['Тип']='Задача';if(par.v['Дата'])v['Дата']=clone(par.v['Дата']);}
   C.create(par.b,v);st.subExp[pid]=true;all();toast('Создан подэлемент','ok');
  })();return;
 }
 if(t.closest('[data-dep-rm]')){
  e.stopImmediatePropagation();
  const[rid,did]=t.closest('[data-dep-rm]').dataset.depRm.split('|'),r=C.DB.rec[rid];
  if(r){C.setv(r,'_dependsOn',(r.v._dependsOn||[]).filter(x=>x!=did));all();}return;
 }
 if(t.closest('[data-tl-shift]')){
  e.stopImmediatePropagation();
  const[bn,dp,ep]=t.closest('[data-tl-shift]').dataset.tlShift.split('|');
  const n=V6.shiftDependentDates(+bn,dp,ep,C,true);
  all();toast(n?('🔗 Сдвинуто дат: '+n+' (с обходом выходных)'):'Все зависимые даты уже в порядке','ok');return;
 }
 if(t.closest('[data-map-z]')){
  e.stopImmediatePropagation();
  const[k,dz]=t.closest('[data-map-z]').dataset.mapZ.split('|'),ms=V6.MAP_STATE[k];
  if(ms){ms.z=Math.max(2,Math.min(18,ms.z+(+dz)));refreshMain();}return;
 }
 if(t.closest('[data-map-fit]')){
  e.stopImmediatePropagation();
  const[k,bn]=t.closest('[data-map-fit]').dataset.mapFit.split('|');
  const pts=C.list(+bn).map(r=>V6.parseCoords(r)).filter(Boolean);
  if(pts.length){V6.MAP_STATE[k]={lat:pts.reduce((s,p)=>s+p.lat,0)/pts.length,lng:pts.reduce((s,p)=>s+p.lng,0)/pts.length,z:11};refreshMain();}
  return;
 }
 if(t.closest('[data-map-geo]')){
  e.stopImmediatePropagation();
  const[bn]=t.closest('[data-map-geo]').dataset.mapGeo.split('|');
  V6.geocodeBase(+bn,C,toast).then(cnt=>{save();refreshMain();toast('🌍 Найдено координат: '+cnt,'ok');});return;
 }
 if(t.closest('[data-gf-clr]')){delete st.gflt[t.closest('[data-gf-clr]').dataset.gfClr];refreshMain();return;}
 if(t.closest('[data-rectab]')){st.recTab=t.closest('[data-rectab]').dataset.rectab;panel();return;}
 if(t.closest('[data-mf-add]')){
  const[rid,pn]=t.closest('[data-mf-add]').dataset.mfAdd.split('|'),r=C.DB.rec[rid];
  const inp=document.querySelector(`[data-mf-inp="${rid}|${pn.replace(/"/g,'\\"')}"]`);
  if(r&&inp&&inp.value.trim()){const fs=V6.parseFiles(r.v[pn]);fs.push({url:inp.value.trim(),name:inp.value.trim().split('/').pop().slice(0,28)||'Файл'});C.setv(r,pn,JSON.stringify(fs));all();}return;
 }
 if(t.closest('[data-mf-del]')){
  const[rid,pn,idx]=t.closest('[data-mf-del]').dataset.mfDel.split('|'),r=C.DB.rec[rid];
  if(r){const fs=V6.parseFiles(r.v[pn]);fs.splice(+idx,1);C.setv(r,pn,fs.length?JSON.stringify(fs):'');all();}return;
 }
 if(t.closest('[data-mf-mv]')){
  const[rid,pn,idx,d]=t.closest('[data-mf-mv]').dataset.mfMv.split('|'),r=C.DB.rec[rid];
  if(r){const fs=V6.parseFiles(r.v[pn]),i=+idx,j=i+(+d);if(j>=0&&j<fs.length){[fs[i],fs[j]]=[fs[j],fs[i]];C.setv(r,pn,JSON.stringify(fs));all();}}return;
 }
 if(t.closest('[data-ct-add]')){
  const path=t.closest('[data-ct-add]').dataset.ctAdd,p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path);
  blk.tabs=blk.tabs||[];blk.tabs.push({name:'Вкладка '+(blk.tabs.length+1),block:{type:'html',title:'Заметка',text:''}});
  savePageMeta(p.id);renderPageBuilder();all();return;
 }
 if(t.closest('[data-ct-del]')){
  const[path,ti]=t.closest('[data-ct-del]').dataset.ctDel.split('|'),p=P_MAP[pgEd.id],blk=getBlockAtPath(p,path);
  blk.tabs.splice(+ti,1);savePageMeta(p.id);renderPageBuilder();all();return;
 }
 if(t.id=='tog_layout'){st.layoutMode=!st.layoutMode;renderPage();return;}
 if(t.closest('[data-pblk-mv]')){
  const[pid,idx,d]=t.closest('[data-pblk-mv]').dataset.pblkMv.split('|'),p=P_MAP[pid],i=+idx,j=i+(+d);
  if(p&&p.blocks&&j>=0&&j<p.blocks.length){[p.blocks[i],p.blocks[j]]=[p.blocks[j],p.blocks[i]];savePageMeta(pid);renderPage();save();}return;
 }
 if(t.closest('[data-copy-code]')){
  const bx=t.closest('.rb-codebox,.rb-mermaid-wrap'),pre=bx&&bx.querySelector('pre');
  if(pre&&navigator.clipboard){navigator.clipboard.writeText(pre.textContent);toast('📋 Код скопирован','ok');}return;
 }
 if(t.closest('[data-jump]')){const el=document.getElementById(t.closest('[data-jump]').dataset.jump);if(el)el.scrollIntoView({behavior:'smooth'});return;} if(x=t.closest('[data-jump-blk]')){const el=document.getElementById(x.dataset.jumpBlk);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(t.closest('[data-plock]')){const pid=t.closest('[data-plock]').dataset.plock,p=P_MAP[pid];if(p){p.locked=!p.locked;if(p.locked)st.layoutMode=false;savePageMeta(pid);renderPage();save();toast(p.locked?'🔒 Страница заблокирована':'🔓 Замок снят','ok');}return;}
 if(t.closest('[data-block-db]')){const bn=t.closest('[data-block-db]').dataset.blockDb,b=window.SCHEMA[bn];if(b){b.locked=!b.locked;saveBaseMeta(+bn);renderBase();save();toast(b.locked?'🔒 База заблокирована':'🔓 Замок снят','ok');}return;}
 if(t.id=='rec_arch'&&st.open){const r=C.DB.rec[st.open];if(r){C.setv(r,'_archived',Date.now());st.open=null;all();toast('📦 Запись перенесена в Архив','ok');}return;}
 if(t.id=='rec_hist'&&st.open){const r=C.DB.rec[st.open];if(r)V6T.openHistoryModal(r,V6API);return;}
 if(t.id=='cmt_add'&&st.open){
  const r=C.DB.rec[st.open],inp=$('#cmt_inp');
  if(r&&inp&&inp.value.trim()){const cm=Array.isArray(r.v._comments)?r.v._comments.slice():[];cm.push({id:'c_'+Date.now().toString(36),ts:Date.now(),text:inp.value.trim(),replyTo:(inp.dataset&&inp.dataset.replyTo)||'',replies:[]});C.setv(r,'_comments',cm);panel();save();}return;
 }
 if(t.closest('[data-cmt-jump]')){const cid=t.closest('[data-cmt-jump]').dataset.cmtJump;st.recTab='links';panel();setTimeout(()=>{const el=document.getElementById('icmt_'+cid);if(el)el.scrollIntoView({behavior:'smooth',block:'center'});},40);return;}if(t.closest('[data-icmt-del]')){const[rid,ici]=t.closest('[data-icmt-del]').dataset.icmtDel.split('|'),rec=C.DB.rec[rid];if(rec&&Array.isArray(rec.v._inlineComments)){const arr=rec.v._inlineComments.slice();arr.splice(+ici,1);C.setv(rec,'_inlineComments',arr);panel();save();}return;}if(t.closest('[data-cmt-del]')){
  const[rid,ci]=t.closest('[data-cmt-del]').dataset.cmtDel.split('|'),r=C.DB.rec[rid];
  if(r&&Array.isArray(r.v._comments)){const cm=r.v._comments.slice();cm.splice(+ci,1);C.setv(r,'_comments',cm);panel();save();}return;
 }
 if(t.closest('[data-ppres]')){
  const p=P_MAP[t.closest('[data-ppres]').dataset.ppres];if(!p)return;
  const slides=[`<h1 style="font-size:34px;margin-bottom:10px">${esc(p.icon||'')} ${esc(p.title)}</h1>${p.ayat?`<blockquote class="ayat">${esc(p.ayat)}</blockquote>`:''}${p.mot?`<p>${esc(p.mot)}</p>`:''}`]
   .concat((p.blocks||[]).map((b,i)=>renderBlock(b,p.id+'_pr_'+i)));
  V6T.openPresentation(slides,p.title);return;
 }
 if(t.closest('[data-rec-pres]')){
  const r=C.DB.rec[t.closest('[data-rec-pres]').dataset.recPres];if(!r)return;
  const parts=String(r.v._body||title(r)).split(/\n---+\n/);
  V6T.openPresentation(parts.map(pt=>V6.renderRichBodyV6(pt,HELPER)),title(r));return;
 }
 if(t.id=='quiet_tog'||t.id=='quiet_off'){st.quietMode=(t.id=='quiet_tog')?!st.quietMode:false;side();refreshMain();return;}
 if(t.closest('[data-pray-tog]')){
  const pn=t.closest('[data-pray-tog]').dataset.prayTog,{r4}=ensureTodayRecords();
  C.setv(r4,pn,!r4.v[pn]);renderMainOnly(true);toast((r4.v[pn]?'✅ ':'○ ')+pn+' отмечен в Ибадат (№4)','ok');return;
 }
 if(t.closest('[data-pmult]')){st.pMult=+t.closest('[data-pmult]').dataset.pmult||1;panel();return;}
 if(t.closest('[data-pink]')){
  const k=t.closest('[data-pink]').dataset.pink;
  if(k=='⌫')st.pinBuf=st.pinBuf.slice(0,-1);
  else if(k!='✓'&&st.pinBuf.length<4)st.pinBuf+=k;
  if(st.pinBuf.length==4||k=='✓'){
   const pinTry=st.pinBuf;
   (async()=>{
    const ok=await verifyAndUpgradePin(pinTry);
    if(ok){st.pinUnlocked[st.view=='base'?('b_'+st.b):st.page]=true;st.pinBuf='';refreshMain();toast('🔓 Доступ открыт','ok');}
    else if(pinTry.length==4||k=='✓'){st.pinBuf='';toast('❌ Неверный ПИН-код','err');}
   })();
   return;
  }
  refreshMain();return;
 }
 if(t.id=='open_tools_hub'){V6T.openToolsHub(V6API);return;}
 if(t.id=='open_voice'){V6T.openVoiceInputModal(V6API);return;}
 if(t.closest('[data-v6focus]')){V6T.openFocusMode(t.closest('[data-v6focus]').dataset.v6focus,V6API);return;}
 if(t.closest('[data-v6split]')){V6T.openSplitTxModal(t.closest('[data-v6split]').dataset.v6split,V6API);return;}
 if(t.closest('[data-v6debt]')){V6T.openDebtCalcModal(t.closest('[data-v6debt]').dataset.v6debt,V6API);return;}
 if(t.closest('[data-v6gym]')){V6T.openGymModeModal(t.closest('[data-v6gym]').dataset.v6gym,V6API);return;}
 if(t.closest('[data-v6tool]')){
  const k=t.closest('[data-v6tool]').dataset.v6tool;
  const map={focus:()=>V6T.openFocusMode(null,V6API),morning:()=>V6T.openDayWizard('morning',V6API),evening:()=>V6T.openDayWizard('evening',V6API),srs:()=>V6T.openSpacedRepModal(V6API),menu2shop:()=>V6T.openMenuToShopModal(V6API),cook:()=>V6T.openWhatToCookModal(V6API),shopmode:()=>V6T.openShoppingModeModal(V6API),bankcsv:()=>V6T.openBankImportModal(V6API),cashflow:()=>V6T.openCashflowForecastModal(V6API),split:()=>V6T.openSplitTxModal(null,V6API),debtcalc:()=>V6T.openDebtCalcModal(null,V6API),gym:()=>V6T.openGymModeModal(null,V6API),skincare:()=>V6T.openSkincareTimerModal(V6API),cycle:()=>V6T.openCycleForecastModal(V6API),graph:()=>V6T.openKnowledgeGraphModal(V6API),voice:()=>V6T.openVoiceInputModal(V6API),archive:()=>V6T.openArchiveModal(V6API),planner:()=>PRO.openSmartPlannerModal(V6API),missed:()=>PRO.openMissedRecurModal(V6API),media:()=>MEDIA_LIB.openMediaLibraryModal(V6API),notion:()=>MEDIA_LIB.openNotionImportModal(V6API),ai:()=>AI_ASSISTANT.openAIDrawer(V6API),drive_bkp:()=>AI_ASSISTANT.backupToGoogleDrive(V6API),notifs:()=>PRO.openNotifCenterModal(V6API),conflicts:()=>PRO.openConflictModal(V6API),health:()=>PRO.openSystemHealthModal(V6API),appearance:()=>V64.openAppearanceStudio(V6API),audit:()=>V64.openAuditLogModal(V6API),doctor:()=>V64.openDbDoctorModal(V6API),reconcile:()=>V64.openReconcileModal(V6API),aes_backup:()=>V64.exportEncryptedBackup(V6API),gcal:()=>runServerAction('sync_calendar','📅 Синхронизация Google Календаря…'),backup:()=>runServerAction('backup_drive','💾 Сохранение бэкапа на Диск…')};
  if(map[k])map[k]();return;
 }
 if(t.id=='rc_add'){RECUR_RULES.push({id:'rc_'+Date.now(),active:true,b:1,title:'Повтор {date}',freq:'weekly',days:['Пн'],vals:{'Тип':'Задача','Статус':'Не начато','Дата':'TODAY'}});saveRecurMeta();renderAppBuilder();save();return;}
 if(t.id=='rc_run_now'){const n=V6T.runRecurringLocal(RECUR_RULES,C,saveRecurMeta);all();toast(n?('🔁 Создано записей: '+n):'Нет созревших шаблонов на сегодня','ok');return;}
 if(t.closest('[data-rc-del]')){RECUR_RULES.splice(+t.closest('[data-rc-del]').dataset.rcDel,1);saveRecurMeta();renderAppBuilder();save();return;}
 if(t.id=='pr_pin_clr'){APP_CFG.pinHash='';st.pinUnlocked={};saveAppMeta();renderAppBuilder();all();toast('🔓 ПИН-код снят','ok');return;}
 if(t.id=='pr_save'){
  const pv=($('#pr_pin')&&$('#pr_pin').value||'').trim();
  if(pv&&!/^\d{4}$/.test(pv)){toast('ПИН должен состоять из 4 цифр','err');return;}
  APP_CFG.lockedPages=$$('[data-pr-lp]:checked').map(el=>el.dataset.prLp);
  APP_CFG.lockedBases=$$('[data-pr-lb]:checked').map(el=>+el.dataset.prLb);
  APP_CFG.kbju={kcal:+$('#pr_kcal').value||1250,p:+$('#pr_p').value||90,f:+$('#pr_f').value||45,c:+$('#pr_c').value||120};
  APP_CFG.prayerCity=$('#pr_city').value||'Москва';
  const glat=parseFloat($('#pr_glat')&&$('#pr_glat').value),glng=parseFloat($('#pr_glng')&&$('#pr_glng').value);
  if(!isNaN(glat)&&!isNaN(glng)){APP_CFG.prayerGeo={name:($('#pr_gnm').value||'Моё место').trim(),lat:glat,lng:glng,tz:Math.round(-new Date().getTimezoneOffset()/60)};if(APP_CFG.prayerCity=='__geo__'||$('#pr_gnm').value.trim())APP_CFG.prayerCity='__geo__';}
  APP_CFG.simpleMode=!!($('#pr_simple')&&$('#pr_simple').checked);
  const wantNotif=!!($('#pr_bnotif')&&$('#pr_bnotif').checked);
  APP_CFG.browserNotif=wantNotif;
  if(wantNotif&&'Notification' in window&&Notification.permission=='default')Notification.requestPermission();
  APP_CFG.quietHours=APP_CFG.quietHours||{start:'23:00',end:'07:30'};
  (async()=>{
   if(pv)APP_CFG.pinHash=V6.hashPinSecure?await V6.hashPinSecure(pv):V6.hashPin(pv);
   saveAppMeta();all();renderAppBuilder();toast('💾 Настройки сохранены','ok');
  })();
  return;
 }
},true);

document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.depAdd){const r=C.DB.rec[t.dataset.depAdd];if(r&&t.value){C.setv(r,'_dependsOn',[...(r.v._dependsOn||[]),t.value]);all();}return;}
 if(t.dataset.hmSrc){st.hmSrc=t.value;refreshMain();return;}
 if(t.dataset.prayCity){APP_CFG.prayerCity=t.value;saveAppMeta();refreshMain();save();return;}
 if(t.dataset.gfYm){st.gflt[t.dataset.gfYm]={...(st.gflt[t.dataset.gfYm]||{}),ym:t.value};refreshMain();return;}
 if(t.dataset.gfPr){st.gflt[t.dataset.gfPr]={...(st.gflt[t.dataset.gfPr]||{}),proj:t.value};refreshMain();return;}
 if(t.dataset.tbCb){const[path,ti,k]=t.dataset.tbCb.split('|');getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti][k]=t.checked;savePageMeta(pgEd.id);refreshMain();return;}
 if(t.dataset.rcK){const[i,k]=t.dataset.rcK.split('|');RECUR_RULES[+i][k]=(k=='b'?+t.value:t.value);saveRecurMeta();renderAppBuilder();save();return;}
 if(t.dataset.rcAct!=null){RECUR_RULES[+t.dataset.rcAct].active=t.checked;saveRecurMeta();save();return;}
 if(t.dataset.rcExtra!=null){
  const ru=RECUR_RULES[+t.dataset.rcExtra];
  if(ru.freq=='monthly')ru.dom=+t.value||1;
  else if(ru.freq=='interval')ru.interval=+t.value||7;
  else ru.days=t.value.split(',').map(x=>x.trim()).filter(Boolean);
  saveRecurMeta();save();return;
 }
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.gfQ){st.gflt[t.dataset.gfQ]={...(st.gflt[t.dataset.gfQ]||{}),q:t.value};refreshMain();return;}
 if(t.dataset.ctNm){const[path,ti]=t.dataset.ctNm.split('|');getBlockAtPath(P_MAP[pgEd.id],path).tabs[+ti].name=t.value;return;}
 if(t.dataset.rcK){const[i,k]=t.dataset.rcK.split('|');if(k=='title'){RECUR_RULES[+i].title=t.value;saveRecurMeta();save();}return;}
});

let colDrag=null,mapDrag=null;
document.addEventListener('mousedown',e=>{
 const rs=e.target.closest('[data-col-rsz]');
 if(rs){e.preventDefault();e.stopPropagation();const th=rs.parentElement;colDrag={key:rs.dataset.colRsz,startX:e.clientX,startW:th.offsetWidth,th};return;}
 const ms=e.target.closest('[data-map-stage]');
 if(ms&&!e.target.closest('.map-pin')){const k=ms.dataset.mapStage,s=V6.MAP_STATE[k];if(s)mapDrag={k,x:e.clientX,y:e.clientY,lat:s.lat,lng:s.lng,z:s.z};}
});
document.addEventListener('mousemove',e=>{
 if(colDrag){const nw=Math.max(70,Math.min(480,colDrag.startW+(e.clientX-colDrag.startX)));st.colW[colDrag.key]=nw;colDrag.th.style.width=nw+'px';colDrag.th.style.minWidth=nw+'px';}
 if(mapDrag){const dx=e.clientX-mapDrag.x,dy=e.clientY-mapDrag.y,degPerPx=360/(256*Math.pow(2,mapDrag.z));V6.MAP_STATE[mapDrag.k].lng=mapDrag.lng-dx*degPerPx;V6.MAP_STATE[mapDrag.k].lat=Math.max(-82,Math.min(82,mapDrag.lat+dy*degPerPx*Math.cos(mapDrag.lat*Math.PI/180)));}
});
document.addEventListener('mouseup',()=>{if(colDrag){colDrag=null;refreshMain();}if(mapDrag){mapDrag=null;refreshMain();}});

document.addEventListener('dragstart',e=>{const bw=e.target.closest('[data-drag-blk]');if(bw){st.dragBlkIdx=+bw.dataset.dragBlk;e.dataTransfer.effectAllowed='move';}});
document.addEventListener('dragover',e=>{const bw=e.target.closest('[data-drag-blk]');if(bw&&st.dragBlkIdx!=null){e.preventDefault();bw.classList.add('drag-over');}});
document.addEventListener('dragleave',e=>{const bw=e.target.closest('[data-drag-blk]');if(bw)bw.classList.remove('drag-over');});
document.addEventListener('drop',e=>{
 const bw=e.target.closest('[data-drag-blk]');
 if(bw&&st.dragBlkIdx!=null){
  e.preventDefault();bw.classList.remove('drag-over');
  const to=+bw.dataset.dragBlk,from=st.dragBlkIdx;st.dragBlkIdx=null;
  const p=P_MAP[st.page];
  if(p&&p.blocks&&from!==to&&from>=0&&to>=0){const[item]=p.blocks.splice(from,1);p.blocks.splice(to,0,item);savePageMeta(p.id);renderPage();save();toast('↕ Порядок блоков обновлён','ok');}
 }
});

document.addEventListener('keydown',e=>{
 if($('#pres-ov')&&$('#pres-ov').classList.contains('on')){
  if(e.key=='Escape')$('#pres-ov').className='';
  else if(e.key=='ArrowRight'&&$('#pres_next'))$('#pres_next').click();
  else if(e.key=='ArrowLeft'&&$('#pres_prev'))$('#pres_prev').click();
  return;
 }
 if(e.key=='Escape'&&$('#ap-studio')&&$('#ap-studio').classList.contains('on')){$('#as_cancel')&&$('#as_cancel').click();return;}
 if(e.key=='Escape'&&$('#v6modal')&&$('#v6modal').classList.contains('on')){V6T.closeToolBox();return;}
 if(e.key=='Escape'&&$('#focus-ov')&&$('#focus-ov').classList.contains('on')){$('#foc_exit')&&$('#foc_exit').click();return;}
});

setTimeout(()=>{
 if(RECUR_RULES.length){const n=V6T.runRecurringLocal(RECUR_RULES,C,saveRecurMeta);if(n){all();toast('🔁 Создано по расписанию: '+n,'ok');}}
},2200);



// =========================================================================
// LIFE OS v6.1 · POLISH & COMPLETENESS HANDLERS (A1, A10, A11, A17, B21)
// =========================================================================
function createSubpageQuick(titleTxt,parentId){
 const id='sub_'+Date.now().toString(36).slice(-5)+Math.random().toString(36).slice(2,5);
 const np={id,icon:'📄',title:titleTxt,parent:parentId||'P0',level:2,links:[parentId||'P0'],btns:[],blocks:[{type:'html',title:titleTxt,text:'',style:'default'}]};
 PAGES.push(np);P_MAP[id]=np;
 savePageMeta(id);
 APP_CFG.pageOrder=PAGES.map(x=>x.id);saveAppMeta();
 side();save();
 return np;
}

document.addEventListener('click',e=>{
 const t=e.target;
 // A1: Add / Delete custom condColor rule
 if(t.closest('[data-cc-add]')){
  const[path,ti]=t.closest('[data-cc-add]').dataset.ccAdd.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];
  const tb=window.SCHEMA[String(tab.b)],fp=(tb&&tb.props.find(x=>x.type=='status'||x.type=='select'))||(tb&&tb.props[0]);
  tab.condColors=tab.condColors||[];
  tab.condColors.push({prop:fp?fp.name:'Статус',op:'eq',val:'',bg:'amber'});
  savePageMeta(p.id);renderPageBuilder();refreshMain();save();return;
 }
 if(t.closest('[data-cc-del]')){
  const[path,ti,ci]=t.closest('[data-cc-del]').dataset.ccDel.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];
  if(tab.condColors){tab.condColors.splice(+ci,1);savePageMeta(p.id);renderPageBuilder();refreshMain();save();}return;
 }
 // A10: BaseBuilder Record Layout sections
 if(t.id=='rl_add'){
  const b=window.SCHEMA[String(dbEd.num)];if(!b)return;
  b.recLayout=b.recLayout||[];b.recLayout.push({title:'Секция '+(b.recLayout.length+1),collapsed:false,props:[]});
  saveBaseMeta(b.num);renderBaseBuilder();panel();save();return;
 }
 if(t.closest('[data-rl-del]')){
  const b=window.SCHEMA[String(dbEd.num)],si=+t.closest('[data-rl-del]').dataset.rlDel;
  if(b&&b.recLayout){b.recLayout.splice(si,1);saveBaseMeta(b.num);renderBaseBuilder();panel();save();}return;
 }
 if(t.closest('[data-rl-mv]')){
  const b=window.SCHEMA[String(dbEd.num)],[si,d]=t.closest('[data-rl-mv]').dataset.rlMv.split('|').map(Number),j=si+d;
  if(b&&b.recLayout&&j>=0&&j<b.recLayout.length){[b.recLayout[si],b.recLayout[j]]=[b.recLayout[j],b.recLayout[si]];saveBaseMeta(b.num);renderBaseBuilder();panel();save();}return;
 }
 // A11: Recurring template custom field add / delete
 if(t.closest('[data-rc-vadd]')){
  const i=+t.closest('[data-rc-vadd]').dataset.rcVadd,ru=RECUR_RULES[i];if(!ru)return;
  const rProps=(window.SCHEMA[String(ru.b)]&&window.SCHEMA[String(ru.b)].props||[]).filter(p=>p.type!='formula'&&p.type!='rollup'&&p.type!='button'&&p.type!='title');
  ru.vals=ru.vals||{};
  const nextP=rProps.find(p=>!(p.name in ru.vals))||rProps[0];
  if(nextP){ru.vals[nextP.name]=nextP.type=='date'?'TODAY':'';saveRecurMeta();renderAppBuilder();save();}return;
 }
 if(t.closest('[data-rc-vdel]')){
  const[i,vk]=t.closest('[data-rc-vdel]').dataset.rcVdel.split('|'),ru=RECUR_RULES[+i];
  if(ru&&ru.vals){delete ru.vals[vk];saveRecurMeta();renderAppBuilder();save();}return;
 }
 // A17: Toolbar quick button "📄 Подстр." inside body editor
 if(t.id=='rb_subpage'){
  const r=C.DB.rec[st.open];if(!r)return;const ta=$('#rb_ta');if(!ta&&st.bodyMode!='blocks')return;
  (async()=>{
   const nm=await PRO.UIDialog.prompt('Название новой дочерней страницы:',{title:'📄 Дочерняя страница',okText:'Создать'});if(!nm||!nm.trim())return;
   const np=createSubpageQuick(nm.trim(),(st.view=='page'&&P_MAP[st.page])?st.page:'P0'),ins='[[page:'+np.id+']] ';
   if(ta){const pos=ta.selectionStart||ta.value.length;ta.value=ta.value.slice(0,pos)+ins+ta.value.slice(pos);C.setv(r,'_body',ta.value);}
   else{const cur=r.v._body||'';C.setv(r,'_body',cur+(cur&&!cur.endsWith('\n')?'\n':'')+ins);if(window.LIFEOS_EDITOR)LIFEOS_EDITOR.resetCache();}
   all();toast('📄 Подстраница «'+np.title+'» создана','ok');
  })();return;
 }
 // B21: Quick-select sensitive bases preset
 if(t.id=='pr_lb_sens'){
  const sens=new Set([11,12,13,14,22,35,36,56,57,58,64,65,66]);
  $$('[data-pr-lb]').forEach(el=>{if(sens.has(+el.dataset.prLb))el.checked=true;});
  toast('Отмечены приватные базы (нажми «Сохранить»)','ok');return;
 }
},true);

document.addEventListener('change',e=>{
 const t=e.target;
 // A1: condColors select changes
 if(t.dataset.ccK){
  const[path,ti,ci,k]=t.dataset.ccK.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];
  if(tab&&tab.condColors&&tab.condColors[+ci]){tab.condColors[+ci][k]=t.value;savePageMeta(p.id);refreshMain();save();}return;
 }
 // A10: BaseBuilder Record Layout checkboxes
 if(t.dataset.rlCol!=null){
  const b=window.SCHEMA[String(dbEd.num)],si=+t.dataset.rlCol;
  if(b&&b.recLayout&&b.recLayout[si]){b.recLayout[si].collapsed=t.checked;saveBaseMeta(b.num);panel();save();}return;
 }
 if(t.dataset.rlProp){
  const b=window.SCHEMA[String(dbEd.num)],[si,pn]=t.dataset.rlProp.split('|');
  if(b&&b.recLayout&&b.recLayout[+si]){
   let arr=b.recLayout[+si].props||[];
   arr=t.checked?(arr.includes(pn)?arr:[...arr,pn]):arr.filter(x=>x!=pn);
   b.recLayout[+si].props=arr;saveBaseMeta(b.num);panel();save();
  }return;
 }
 // A11: Recurring custom field key rename / value change
 if(t.dataset.rcVk){
  const[i,oldK]=t.dataset.rcVk.split('|'),ru=RECUR_RULES[+i],newK=t.value;
  if(ru&&ru.vals&&newK&&newK!==oldK){const v=ru.vals[oldK];delete ru.vals[oldK];ru.vals[newK]=v;saveRecurMeta();renderAppBuilder();save();}return;
 }
 if(t.dataset.rcVv){
  const[i,vk]=t.dataset.rcVv.split('|'),ru=RECUR_RULES[+i];
  if(ru&&ru.vals){ru.vals[vk]=t.value;saveRecurMeta();save();}return;
 }
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.ccK){
  const[path,ti,ci,k]=t.dataset.ccK.split('|'),p=P_MAP[pgEd.id],tab=getBlockAtPath(p,path).tabs[+ti];
  if(tab&&tab.condColors&&tab.condColors[+ci]){tab.condColors[+ci][k]=t.value;savePageMeta(p.id);refreshMain();}return;
 }
 if(t.dataset.rlTit!=null){
  const b=window.SCHEMA[String(dbEd.num)],si=+t.dataset.rlTit;
  if(b&&b.recLayout&&b.recLayout[si]){b.recLayout[si].title=t.value;saveBaseMeta(b.num);panel();}return;
 }
 if(t.dataset.rcVv){
  const[i,vk]=t.dataset.rcVv.split('|'),ru=RECUR_RULES[+i];
  if(ru&&ru.vals){ru.vals[vk]=t.value;saveRecurMeta();}return;
 }
});



// =========================================================================
// LIFE OS v6.2 · RELATION PICKER, CALENDAR WEEK/DAY, FAB, BOTTOM NAV, GEO, SIMPLE MODE, PWA
// =========================================================================
function renderRelDropdown(inp){
 const[propName,targetB]=inp.dataset.relQ.split('|'),r=C.DB.rec[st.open];
 const dd=inp.parentElement&&inp.parentElement.querySelector('.rel-dd');
 if(!dd||!r)return;
 if(!PRO.ACCESS.canAccessBase(+targetB,APP_CFG,st)){
  dd.innerHTML=`<div class="rel-opt"><span>🔐 База №${targetB} закрыта ПИН-кодом</span></div>`;
  dd.classList.add('on');return;
 }
 const q=(inp.value||'').trim().toLowerCase(),cur=r.v[propName]||[];
 const matches=C.list(+targetB).filter(x=>!cur.includes(x.id)&&(!q||title(x).toLowerCase().includes(q)))
  .sort((a,b)=>title(a).localeCompare(title(b),'ru')).slice(0,40);
 const createRow=q?`<div class="rel-opt create" data-rel-new="${esc(propName)}|${targetB}|${esc(inp.value.trim())}">➕ Создать «${esc(inp.value.trim())}» в №${targetB} и привязать</div>`
  :`<div class="rel-opt create" data-rel-new="${esc(propName)}|${targetB}|">➕ Создать новую запись в №${targetB} и привязать…</div>`;
 dd.innerHTML=matches.map(x=>`<div class="rel-opt" data-rel-pick="${esc(propName)}|${x.id}"><span>${esc(title(x))}</span><small class="cnt">№${targetB}</small></div>`).join('')+createRow;
 dd.classList.add('on');
}

function detectPrayerGeo(){
 if(!navigator.geolocation){toast('Геолокация не поддерживается браузером','err');return;}
 toast('📍 Определяю координаты…');
 navigator.geolocation.getCurrentPosition(async pos=>{
  const lat=+pos.coords.latitude.toFixed(4),lng=+pos.coords.longitude.toFixed(4),tz=Math.round(-new Date().getTimezoneOffset()/60);
  let cityName=`${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  try{
   const res=await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ru`);
   const j=await res.json();
   const a=j&&j.address;
   if(a)cityName=a.city||a.town||a.village||a.state||cityName;
  }catch(e){}
  APP_CFG.prayerGeo={name:cityName,lat,lng,tz};
  APP_CFG.prayerCity='__geo__';
  saveAppMeta();all();if($('#amodel').classList.contains('on'))renderAppBuilder();
  toast('📍 Намазы настроены: '+cityName,'ok');
 },err=>toast('Не удалось получить геолокацию: '+err.message,'err'),{timeout:10000});
}

document.addEventListener('focusin',e=>{
 if(e.target&&e.target.classList&&e.target.classList.contains('rel-q'))renderRelDropdown(e.target);
});
document.addEventListener('input',e=>{
 if(e.target&&e.target.classList&&e.target.classList.contains('rel-q'))renderRelDropdown(e.target);
});
document.addEventListener('click',e=>{
 const t=e.target;
 // Close relation dropdowns on outside click
 if(!t.closest('.rel-pick'))$$('.rel-dd.on').forEach(d=>d.classList.remove('on'));

 // Smart Relation Picker: select existing
 if(t.closest('[data-rel-pick]')){
  e.stopImmediatePropagation();
  const[propName,tid]=t.closest('[data-rel-pick]').dataset.relPick.split('|'),r=C.DB.rec[st.open];
  if(r){C.setv(r,propName,[...(r.v[propName]||[]),tid]);all();}
  return;
 }
 // Smart Relation Picker: create new record inline and link immediately
 if(t.closest('[data-rel-new]')){
  e.stopImmediatePropagation();
  const parts=t.closest('[data-rel-new]').dataset.relNew.split('|'),propName=parts[0],targetB=+parts[1];
  let nm=parts.slice(2).join('|').trim();
  (async()=>{
   if(!nm)nm=((await PRO.UIDialog.prompt('Название новой записи в №'+targetB+':',{title:'➕ Новая связанная запись',okText:'Создать и привязать'}))||'').trim();
   if(!nm)return;
   const r=C.DB.rec[st.open];if(!r)return;
   const tp=titleProp(targetB),vals={};if(tp)vals[tp.name]=nm;
   const nr=C.create(targetB,vals);
   if(nr){C.setv(r,propName,[...(r.v[propName]||[]),nr.id]);all();toast('➕ Создано и связано: '+nm,'ok');}
  })();return;
 }

 // Calendar mode switch (month / week / day)
 if(t.closest('[data-cmode]')){
  e.stopImmediatePropagation();
  st.calMode=t.closest('[data-cmode]').dataset.cmode;st.calOff=0;refreshMain();return;
 }
 // Calendar click-to-add on day cell or hour slot
 if(t.closest('[data-cday-add]')){
  if(t.closest('[data-r]'))return; // don't hijack clicking existing event
  e.stopImmediatePropagation();
  const[bn,iso,dp]=t.closest('[data-cday-add]').dataset.cdayAdd.split('|'),n=+bn;
  const vals={};vals[dp]={s:iso,e:null};
  if(iso.includes('T')&&C.pdef(n,'Блок (время)'))vals['Блок (время)']={s:iso,e:null};
  if(n==1){vals['Тип']='Задача';vals['Статус']='Не начато';}
  createWithVals(n,vals,true);all();return;
 }

 // FAB & Mobile Bottom Nav
 if(t.id=='fab-add'||t.closest('#fab-add')||t.closest('#bn_add')){V6T.openQuickCaptureModal(V6API,'inbox');return;}
 if(t.closest('#bn_qf')){openQuickFind();return;}
 if(t.closest('#bn_menu')){st.sideOpen=!st.sideOpen;side();return;}

 // Base all-columns toggle
 if(t.closest('[data-allcols]')){
  const n=+t.closest('[data-allcols]').dataset.allcols;
  st.showAllCols[n]=!st.showAllCols[n];renderBase();return;
 }

 // Simple Mode toggles
 if(t.id=='simple_tog'||t.closest('#simple_off')){
  APP_CFG.simpleMode=(t.id=='simple_tog')?!APP_CFG.simpleMode:false;
  saveAppMeta();side();toast(APP_CFG.simpleMode?'🌱 Включён Простой режим (6 разделов)':'🧩 Показаны все разделы Life OS','ok');return;
 }

 // Prayer geolocation button
 if(t.id=='pray_geo_btn'||t.id=='pr_geo_detect'){detectPrayerGeo();return;}
},true);

// Hotkey 'N' -> Global Quick Capture
document.addEventListener('keydown',e=>{
 const tag=(document.activeElement&&document.activeElement.tagName)||'';
 if(!['INPUT','TEXTAREA','SELECT'].includes(tag)&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.key.toLowerCase()=='n'){
  if(!$$('.modal.on').length&&!$('#focus-ov').classList.contains('on')&&!$('#pres-ov').classList.contains('on')){
   e.preventDefault();V6T.openQuickCaptureModal(V6API,'inbox');
  }
 }
});

// Optional Browser Notification Reminder loop (every 60s while app is open)
const _notifiedIds=new Set();
setInterval(()=>{
 if(!APP_CFG.browserNotif||!('Notification' in window)||Notification.permission!='granted')return;
 const nowMs=Date.now(),t=todayISO();
 C.list(1).forEach(r=>{
  if(['Завершено','Отменено'].includes(r.v['Статус'])||_notifiedIds.has(r.id))return;
  const ds=String((r.v['Блок (время)']&&r.v['Блок (время)'].s)||(r.v['Дата']&&r.v['Дата'].s)||'');
  if(ds.length<=10||!ds.includes('T')||!ds.startsWith(t))return;
  const dt=new Date(ds);if(isNaN(dt.getTime()))return;
  const diff=(dt.getTime()-nowMs)/60000;
  if(diff>=-2&&diff<=15){
   _notifiedIds.add(r.id);
   try{new Notification('🥥 Life OS · Напоминание',{body:'⏰ '+ds.slice(11,16)+' — '+(r.v['Название']||'Задача')});}catch(e){}
  }
 });
},60000);

// Safe PWA Service Worker registration (only on https:// or localhost)
if('serviceWorker' in navigator&&(location.protocol=='https:'||location.hostname=='localhost'||location.hostname=='127.0.0.1')){
 let _swRefreshing=false;
 const _hadSwController=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(_hadSwController&&!_swRefreshing){_swRefreshing=true;location.reload();}});
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const showUpd=(worker)=>{
   const bar=$('#pwa-upd-bar');if(!bar||!worker)return;
   bar.innerHTML=`<span>✨ Доступно обновление Life OS</span><button class="sm" id="pwa_apply_upd">Сохранить и обновить</button><button class="sm sec" id="pwa_later">Позже</button>`;
   bar.className='on';
   bar.onclick=async e=>{
    if(e.target.id=='pwa_later'){bar.className='';return;}
    if(e.target.id=='pwa_apply_upd'){
     e.target.disabled=true;e.target.textContent='Сохранение…';
     await SaveMgr.flush();
     worker.postMessage({type:'SKIP_WAITING'});
    }
   };
  };
  if(reg.waiting)showUpd(reg.waiting);
  reg.addEventListener('updatefound',()=>{
   const nw=reg.installing;if(!nw)return;
   nw.addEventListener('statechange',()=>{if(nw.state=='installed'&&navigator.serviceWorker.controller)showUpd(nw);});
  });
 }).catch(()=>{});
}



// =========================================================================
// LIFE OS v6.4 · PERSISTENT UNDO/REDO + TEXT/BODY SNAP + AUDIT + ARROWS + QUICK SHEET
// =========================================================================
let _histSaveT=null,_auditSaveT=null;
C.HOOKS.onHistChange=()=>{
 clearTimeout(_histSaveT);
 _histSaveT=setTimeout(()=>{idbSet('hist',JSON.stringify({undo:C.HIST.undo.slice(-C.HIST.max),redo:C.HIST.redo.slice(-C.HIST.max)})).catch(()=>{});},350);
};
V64.setAuditPersister(arr=>{
 clearTimeout(_auditSaveT);
 _auditSaveT=setTimeout(()=>{idbSet('audit',JSON.stringify(arr.slice(0,250))).catch(()=>{});},350);
});
C.HOOKS.onAudit=(entry)=>V64.pushAudit(entry);
C.HOOKS.onCheckpoint=(key,recMap)=>_putCheckpointAsync(key,recMap);
C.HOOKS.onCheckpointDrop=(key)=>_dropCheckpointAsync(key);
C.HOOKS.onCheckpointLoad=(key)=>{
 const hit=_CP_CACHE.get(key);
 if(hit)return hit;
 idb().then(d=>{
  const q=d.transaction('checkpoints','readonly').objectStore('checkpoints').get(key);
  q.onsuccess=()=>{if(q.result&&q.result.rec){_CP_CACHE.set(key,q.result.rec);toast('ℹ️ Чекпоинт подгружен из IDB — нажми ↩ ещё раз для отката','ok');}};
 }).catch(()=>{});
 return null;
};

let _panelEditSnap=null;
document.addEventListener('focusin',e=>{
 const t=e.target;
 if(!t||!$('#panel')||!$('#panel').contains(t))return;
 const r=C.DB.rec[st.open];if(!r||r.b<=0)return;
 if(t.dataset.body||(t.dataset.p!=null&&['INPUT','TEXTAREA'].includes(t.tagName)&&!['checkbox','date','time'].includes(t.type))){
  const clean=clone(r);if(clean.v&&clean.v._hist)delete clean.v._hist;
  const fname=t.dataset.body?'_body':t.dataset.p;
  _panelEditSnap={id:r.id,field:fname,beforeRec:clean,beforeVal:r.v[fname]};
 }
});
document.addEventListener('focusout',e=>{
 if(!_panelEditSnap)return;
 const snapInfo=_panelEditSnap;_panelEditSnap=null;
 const r=C.DB.rec[snapInfo.id];if(!r)return;
 const afterVal=r.v[snapInfo.field];
 if(JSON.stringify(snapInfo.beforeVal)!==JSON.stringify(afterVal)){
  const lbl=snapInfo.field=='_body'?'Заметка':snapInfo.field;
  C.pushDiff('Текст «'+lbl+'»',[r.id],{[r.id]:{rec:snapInfo.beforeRec,del:null}});
  V64.pushAudit({type:'edit',b:r.b,recId:r.id,recTitle:title(r),field:lbl,before:snapInfo.beforeVal,after:afterVal,snapBefore:snapInfo.beforeRec});
  side();
 }
});

document.addEventListener('click',e=>{
 const t=e.target;
 if(t.closest('[data-undo-act]')){
  e.stopImmediatePropagation();
  const l=C.undo();
  if(l){applyMeta();toast('↩ Отменено: '+l,'ok');all();}
  return;
 }
 if(t.closest('[data-redo-act]')){
  e.stopImmediatePropagation();
  const l=C.redo();
  if(l){applyMeta();toast('↪ Повторено: '+l,'ok');all();}
  return;
 }
 const qs=t.closest('[data-qsheet]');
 if(qs){
  e.stopImmediatePropagation();
  V64.openQuickActionSheet(qs.dataset.qsheet,V6API);
  return;
 }
},true);

document.addEventListener('keydown',e=>{
 if($('#qfmodal')&&$('#qfmodal').classList.contains('on')){
  const items=$$('#qf_list .qf-item');
  if(!items.length)return;
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){
   e.preventDefault();
   let idx=items.findIndex(el=>el.classList.contains('sel'));
   idx=e.key=='ArrowDown'?(idx+1)%items.length:(idx<=0?items.length-1:idx-1);
   items.forEach((el,i)=>el.classList.toggle('sel',i===idx));
   items[idx].scrollIntoView({block:'nearest'});
   return;
  }
  if(e.key=='Enter'){
   const sel=$('#qf_list .qf-item.sel')||items[0];
   if(sel){e.preventDefault();sel.click();}
   return;
  }
 }
 const ae=document.activeElement;
 if(ae&&ae.classList&&ae.classList.contains('rel-q')){
  const dd=ae.parentElement&&ae.parentElement.querySelector('.rel-dd.on');
  if(!dd)return;
  const opts=Array.from(dd.querySelectorAll('.rel-opt'));
  if(!opts.length)return;
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){
   e.preventDefault();
   let idx=opts.findIndex(el=>el.classList.contains('sel'));
   idx=e.key=='ArrowDown'?(idx+1)%opts.length:(idx<=0?opts.length-1:idx-1);
   opts.forEach((el,i)=>el.classList.toggle('sel',i===idx));
   opts[idx].scrollIntoView({block:'nearest'});
   return;
  }
  if(e.key=='Enter'){
   const sel=dd.querySelector('.rel-opt.sel')||opts[0];
   if(sel){e.preventDefault();sel.click();}
   return;
  }
  if(e.key=='Escape'){dd.classList.remove('on');return;}
 }
});

// Re-apply device-specific Appearance profile if viewport switches desktop <-> mobile
let _lastMob=window.innerWidth<=900;
window.addEventListener('resize',()=>{
 const m=window.innerWidth<=900;
 if(m!==_lastMob){_lastMob=m;applyTheme();}
});



// =========================================================================
// LIFE OS v6.4.1 PRO · WIRING (PERSISTORS, ONLINE AUTO-SYNC, QF CMDS,
// EMOJI STUDIO, TABLE KEYBOARD NAV & MOBILE TOUCH DRAG-AND-DROP)
// =========================================================================
PRO.setConflictPersister(arr=>idbSet('conflicts',JSON.stringify(arr)).catch(()=>{}));
PRO.setNotifPersister(arr=>idbSet('notifs',JSON.stringify(arr)).catch(()=>{}));

window.addEventListener('online',()=>{
 syncRetryCount=0;if(syncRetryTimer){clearTimeout(syncRetryTimer);syncRetryTimer=null;}
 toast('🟢 Сеть восстановлена — синхронизирую очередь изменений…','ok');
 syncNow(true,false);
});
window.addEventListener('offline',()=>{
 setSyncUI('','Офлайн (данные сохраняются локально)');
});

document.addEventListener('click',e=>{
 const t=e.target;
 const qfF=t.closest('[data-qf-flt]');
 if(qfF){e.stopImmediatePropagation();qfFilter=qfF.dataset.qfFlt;renderQF($('#qf_inp')?$('#qf_inp').value:'');return;}
 const qfC=t.closest('[data-qf-cmd]');
 if(qfC){
  e.stopImmediatePropagation();
  const cmd=QF_CMDS.find(x=>x.id==qfC.dataset.qfCmd);
  $('#qfmodal').className='modal';
  if(cmd)cmd.run();
  return;
 }
 const epM=t.closest('[data-ep-more]');
 if(epM){
  e.stopImmediatePropagation();
  const dr=document.querySelector(`[data-ep-drawer="${epM.dataset.epMore}"]`);
  if(dr)dr.style.display=(dr.style.display=='none'||!dr.style.display)?'block':'none';
  return;
 }
},true);

document.addEventListener('input',e=>{
 const t=e.target;
 if(t&&t.dataset&&t.dataset.epQ){
  const tid=t.dataset.epQ,q=(t.value||'').trim();
  const resBox=document.querySelector(`[data-ep-res="${tid}"]`);
  if(q&&/\p{Extended_Pictographic}/u.test(q)){
   PRO.trackRecentEmoji(q);
   const targetEl=document.getElementById(tid);
   if(targetEl){targetEl.value=q;targetEl.dispatchEvent(new Event('input',{bubbles:true}));targetEl.dispatchEvent(new Event('change',{bubbles:true}));}
   if(resBox){resBox.style.display='none';resBox.innerHTML='';}
   return;
  }
  if(resBox){
   const found=PRO.searchEmojisByText(q);
   if(found&&found.length){
    resBox.style.display='block';
    resBox.innerHTML=`<div style="font-size:10px;color:var(--soft)">Найдено (${found.length}):</div><div class="epick" data-epick="${tid}">${found.map(em=>`<button type="button" data-eval="${em}">${em}</button>`).join('')}</div>`;
   }else if(q){
    resBox.style.display='block';
    resBox.innerHTML=`<div class="cnt" style="font-size:11px">По слову «${esc(q)}» не найдено — можно вставить любой эмодзи прямо с клавиатуры iPhone</div>`;
   }else{
    resBox.style.display='none';resBox.innerHTML='';
   }
  }
 }
});
document.addEventListener('contextmenu',e=>{
 const eb=e.target.closest('[data-eval]');
 if(eb){
  e.preventDefault();
  const added=PRO.toggleFavEmoji(eb.dataset.eval);
  toast((added?'⭐ Добавлено в избранные: ':'Убрано из избранных: ')+eb.dataset.eval,'ok');
 }
});
document.addEventListener('click',e=>{
 const qh=e.target.closest('[data-qf-hist]');
 if(qh){
  e.stopImmediatePropagation();
  const inp=$('#qf_inp');if(inp){inp.value=qh.dataset.qfHist;renderQF(inp.value);inp.focus();}
  return;
 }
 const qfi=e.target.closest('#qf_list .qf-item');
 if(qfi&&$('#qf_inp')&&$('#qf_inp').value.trim())_addQFHist($('#qf_inp').value.trim());
 const rba=e.target.closest('[data-rb-blk]');
 if(rba){
  e.stopImmediatePropagation();
  const ta=$('#rb_ta'),r=C.DB.rec[st.open];if(!ta||!r)return;
  const act=rba.dataset.rbBlk,val=ta.value||'',pos=ta.selectionStart||0;
  const lines=val.split('\n');
  let charCnt=0,li=0;
  for(let i=0;i<lines.length;i++){if(charCnt+lines[i].length>=pos){li=i;break;}charCnt+=lines[i].length+1;}
  if(act=='up'&&li>0){[lines[li-1],lines[li]]=[lines[li],lines[li-1]];}
  else if(act=='dn'&&li<lines.length-1){[lines[li+1],lines[li]]=[lines[li],lines[li+1]];}
  else if(act=='dup'){lines.splice(li+1,0,lines[li]);}
  else if(act=='del'){lines.splice(li,1);}
  ta.value=lines.join('\n');C.setv(r,'_body',ta.value);save();ta.focus();
  return;
 }
},true);

// 8.2: Table Keyboard Navigation (Arrows / Tab / Enter)
document.addEventListener('click',e=>{
 const td=e.target.closest('td[data-cell]');
 if(td){$$('td.cell-focus').forEach(x=>x.classList.remove('cell-focus'));td.classList.add('cell-focus');}
});
document.addEventListener('keydown',e=>{
 const tag=(document.activeElement&&document.activeElement.tagName)||'';
 if(['INPUT','TEXTAREA','SELECT'].includes(tag))return;
 const cur=$('td.cell-focus');if(!cur)return;
 const tr=cur.parentElement,tbody=tr&&tr.parentElement;if(!tbody)return;
 const cells=Array.from(tr.querySelectorAll('td[data-cell]')),ci=cells.indexOf(cur);
 const rows=Array.from(tbody.querySelectorAll('tr[data-r]')),ri=rows.indexOf(tr);
 let next=null;
 if(e.key=='ArrowRight'||(e.key=='Tab'&&!e.shiftKey)){next=cells[ci+1]||(rows[ri+1]&&rows[ri+1].querySelector('td[data-cell]'));}
 else if(e.key=='ArrowLeft'||(e.key=='Tab'&&e.shiftKey)){next=cells[ci-1]||(rows[ri-1]&&Array.from(rows[ri-1].querySelectorAll('td[data-cell]')).pop());}
 else if(e.key=='ArrowDown'&&rows[ri+1]){const nc=Array.from(rows[ri+1].querySelectorAll('td[data-cell]'));next=nc[Math.min(ci,nc.length-1)];}
 else if(e.key=='ArrowUp'&&rows[ri-1]){const nc=Array.from(rows[ri-1].querySelectorAll('td[data-cell]'));next=nc[Math.min(ci,nc.length-1)];}
 else if(e.key=='Enter'){e.preventDefault();cur.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));return;}
 if(next){e.preventDefault();cur.classList.remove('cell-focus');next.classList.add('cell-focus');next.scrollIntoView({block:'nearest',inline:'nearest'});}
});

// 11: Mobile Touch / Pointer Drag-and-Drop (long-press 350ms)
let _tDrag=null;
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 const card=e.target.closest('[data-drag-card],[data-drag-cal]');
 if(!card||e.target.closest('button,input,select,a'))return;
 const sx=e.clientX,sy=e.clientY;
 const timer=setTimeout(()=>{
  const isBoard=!!card.dataset.dragCard;
  const[id,prop]=(isBoard?card.dataset.dragCard:card.dataset.dragCal).split('|');
  const ghost=document.createElement('div');
  ghost.className='touch-ghost';ghost.textContent=(card.textContent||'').trim().slice(0,40);
  ghost.style.left=(sx-40)+'px';ghost.style.top=(sy-24)+'px';
  document.body.appendChild(ghost);
  _tDrag={kind:isBoard?'board':'cal',id,prop,ghost};
  if(navigator.vibrate)try{navigator.vibrate(25);}catch(x){}
 },350);
 const cancel=()=>{clearTimeout(timer);document.removeEventListener('pointermove',chkMove);document.removeEventListener('pointerup',cancel);document.removeEventListener('pointercancel',cancel);};
 const chkMove=(ev)=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>12)cancel();};
 document.addEventListener('pointermove',chkMove,{passive:true});
 document.addEventListener('pointerup',cancel,{once:true});
 document.addEventListener('pointercancel',cancel,{once:true});
},{passive:true});

document.addEventListener('pointermove',e=>{
 if(!_tDrag)return;
 e.preventDefault();
 _tDrag.ghost.style.left=(e.clientX-40)+'px';
 _tDrag.ghost.style.top=(e.clientY-24)+'px';
 $$('.drag-over').forEach(x=>x.classList.remove('drag-over'));
 const el=document.elementFromPoint(e.clientX,e.clientY);
 const tgt=el&&(_tDrag.kind=='board'?el.closest('[data-bcol]'):el.closest('[data-cday],[data-chour]'));
 if(tgt)tgt.classList.add('drag-over');
},{passive:false});

document.addEventListener('pointerup',e=>{
 if(!_tDrag)return;
 const d=_tDrag;_tDrag=null;
 d.ghost.remove();
 $$('.drag-over').forEach(x=>x.classList.remove('drag-over'));
 const el=document.elementFromPoint(e.clientX,e.clientY);
 if(!el)return;
 const r=C.DB.rec[d.id];if(!r)return;
 if(d.kind=='board'){
  const col=el.closest('[data-bcol]');
  if(col){const rawB=col.dataset.bcol||'',sep=rawB.indexOf('|'),colP=sep>=0?rawB.slice(0,sep):d.prop,rawV=sep>=0?rawB.slice(sep+1):rawB;if(colP===d.prop){const nv=(rawV=='Без группы'||rawV=='(пусто)')?'':rawV;C.setv(r,d.prop,nv);all();toast('Перемещено: '+(rawV||'Без группы'),'ok');}}
 }else{
  const hr=el.closest('[data-chour]'),day=el.closest('[data-cday]');
  if(hr){const hISO=hr.dataset.chour;C.setv(r,d.prop,{s:hISO,e:null});if(C.pdef(r.b,'Блок (время)'))C.setv(r,'Блок (время)',{s:hISO,e:null},{noSnap:true});all();toast('⏱ Перенесено на '+hISO.slice(11,16),'ok');}
  else if(day){const nd=day.dataset.cday;C.setv(r,d.prop,{s:nd,e:null});renderMainOnly(true);toast('📅 Перенесено на '+nd,'ok');}
 }
});


function searchRecordsAdvanced(query,opts){
 opts=opts||{};
 const raw=String(query||'').trim();
 if(!raw)return[];
 let baseFilter=null,q=raw.toLowerCase();
 const bm=/^(?:b|base|№):(\d+)\s+(.*)$/i.exec(raw);
 if(bm){baseFilter=Number(bm[1]);q=bm[2].trim().toLowerCase();}
 const hits=[];
 Object.values(C.DB.rec||{}).forEach(r=>{
  if(!r||r.b<=0||(r.v&&r.v._trashed))return;
  if(baseFilter!=null&&Number(r.b)!==baseFilter)return;
  if(opts.canSee&&!opts.canSee(r))return;
  const ttl=title(r).toLowerCase();
  const body=String(r.v._body||'').toLowerCase();
  const cmts=JSON.stringify(r.v._comments||[]).toLowerCase();
  const icmts=JSON.stringify(r.v._inlineComments||[]).toLowerCase();
  let score=0;
  if(!q)score=1;
  else{
   if(ttl.includes(q))score+=10;
   if(body.includes(q))score+=5;
   if(cmts.includes(q)||icmts.includes(q))score+=3;
   if(!score&&looksFor(r,q))score+=2;
  }
  if(score>0)hits.push({rec:r,score});
 });
 hits.sort((a,b)=>b.score-a.score||(b.rec.e||0)-(a.rec.e||0));
 return hits.slice(0,opts.limit||40).map(x=>x.rec);
}
function exportRecordMarkdown(r){
 if(!r||r.b<=0)return'';
 const lines=['# '+title(r),'','> База: №'+r.b+(C.base(r.b)?' ('+C.base(r.b).name+')':''),''];
 Object.entries(r.v||{}).forEach(([k,v])=>{
  if(k.startsWith('_'))return;
  const fmt=LF.fmt(C.get(r,k));
  if(fmt!=='')lines.push('- **'+k+':** '+fmt);
 });
 if(r.v._body){lines.push('',r.v._body);}
 return lines.join('\n');
}

function looksFor(r,q){return Object.entries(r.v||{}).some(([k,v])=>k!='_hist'&&[].concat(v).some(x=>{if(typeof x=='number')return String(x).includes(q);if(typeof x!='string')return false;const t=C.DB.rec[x]?title(C.DB.rec[x]):x;return t.toLowerCase().includes(q)}))}
(()=>{
const VARS={bg:['--bg','Фон'],side:['--side','Меню'],card:['--card','Карточки'],soft:['--brown-bg','Плашки'],accent:['--brown','Акцент'],ink:['--ink','Текст'],line:['--line','Линии']};
const EXTRA_VARS={brownD:'--brown-d',muted:'--muted',inputBg:'--input-bg',hoverBg:'--hover-bg',thBg:'--th-bg',grpBg:'--grp-bg',lineD:'--line-d'};
const PRE={'Олива':'#fbfaf6,#f3f1ea,#ffffff,#e9ebe0,#77805c,#2f2e26,#e3e1d5','Пудра':'#fdf9f8,#f8efee,#ffffff,#f6e6e5,#b9767a,#3a2b2b,#eedcda','Латте':'#faf6ef,#f1e8db,#ffffff,#f3e6d6,#a47551,#3a2d24,#e6d8c6','Графит':'#f7f7f6,#eeeeec,#ffffff,#e7e7e4,#55595c,#222426,#dddddb','Ночь':'#1e1d1b,#262522,#2b2a27,#34322d,#b9a580,#eeeae0,#403d37'};
let pgThemeFlt='all';
const cur=()=>st.view=='page'?P_MAP[st.page]:null;
function paint(){
 const p=cur(),pal=(p&&p.palette!==undefined)?(p.palette||{}):(planOn(p)?Object.fromEntries(Object.keys(VARS).map((k,i)=>[k,PRE['Олива'].split(',')[i]])):{}),o=p&&p.look||{},b=document.body;
 for(const k in VARS){const n=VARS[k][0];pal[k]?b.style.setProperty(n,pal[k]):b.style.removeProperty(n)}
 for(const k in EXTRA_VARS){const n=EXTRA_VARS[k];pal[k]?b.style.setProperty(n,pal[k]):b.style.removeProperty(n)}
 if(!pal.brownD){pal.accent?b.style.setProperty('--brown-d',pal.accent):b.style.removeProperty('--brown-d')}
 b.style.background=pal.bg||'';b.style.color=pal.ink||'';
 ['serif','arch','quiet'].forEach(k=>b.classList.toggle('pg-'+k,!!o[k]||(k=='serif'&&planOn(p))));
 b.classList.toggle('pg-left',o.cols=='left');b.classList.toggle('pg-right',o.cols=='right');
 btn.style.display=p&&!p.locked?'':'none';if(!p)panel.hidden=true;
}
function store(p){savePageMeta(p.id);save();paint()}
const btn=document.createElement('button');btn.id='pgBtn';btn.className='sm sec';btn.textContent='🎨';btn.title='Оформление страницы';
const panel=document.createElement('div');panel.id='pgPanel';panel.hidden=true;
document.body.append(btn,panel);
const hex=n=>{const v=getComputedStyle(document.body).getPropertyValue(n).trim();return /^#[0-9a-f]{6}$/i.test(v)?v:'#ffffff'};
function draw(){
 const p=cur();if(!p)return;const o=p.look||{};
 const themeEntries=Object.entries(THEMES).filter(([,tv])=>pgThemeFlt=='dark'?!!tv.dark:(pgThemeFlt=='light'?!tv.dark:true));
 const fltBar=`<div style="display:flex;gap:4px;margin:6px 0 4px">${[['all','Все ('+Object.keys(THEMES).length+')'],['light','☀️ Светлые'],['dark','🌙 Тёмные']].map(([k,l])=>`<button type="button" class="mini-btn ${pgThemeFlt==k?'pri':''}" data-pg-tflt="${k}">${l}</button>`).join('')}</div>`;
 const thGrid=`<div class="pg-th-grid">${themeEntries.map(([tk,tv])=>`<button type="button" class="pg-th-it${p.palette&&p.palette._themeKey==tk?' on':''}" data-pg-theme="${tk}" title="${esc(tv.label)}"><span class="pg-th-sw" style="background:linear-gradient(135deg,${tv.bg} 34%,${tv.side} 34%,${tv.side} 64%,${tv.brown} 64%)"></span><span>${esc(tv.label)}</span></button>`).join('')}</div>`;
 panel.innerHTML='<b>Эта страница</b><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px">'+Object.keys(PRE).map(n=>`<button type="button" class="mini-btn" data-pre="${n}">${n}</button>`).join('')+'</div>'
 +fltBar+thGrid
 +`<details style="margin:6px 0"><summary style="cursor:pointer;font-size:12px;color:var(--muted)">🎛 Свои цвета вручную</summary>`
 +Object.entries(VARS).map(([k,[n,t]])=>`<label>${t}<input type="color" data-col="${k}" value="${hex(n)}"></label>`).join('')+`</details>`
 +`<label>Вид планнера<input type="checkbox" data-opt="planner" ${planOn(p)?'checked':''}></label>`
 +[['serif','Заголовки с засечками'],['arch','Фото разделов аркой'],['quiet','Прятать шестерёнки']].map(([k,t])=>`<label>${t}<input type="checkbox" data-opt="${k}" ${o[k]?'checked':''}></label>`).join('')
 +`<label>Две колонки<select data-cols>${[['','Поровну'],['left','Узкая слева'],['right','Узкая справа']].map(([v,t])=>`<option value="${v}" ${o.cols==v?'selected':''}>${t}</option>`).join('')}</select></label><button type="button" class="sm sec" style="width:100%;margin-top:6px" data-reset>Как в общей теме</button>`;
}
btn.onclick=()=>{panel.hidden=!panel.hidden;draw()};
panel.addEventListener('click',e=>{
 e.stopPropagation();
 const p=cur();if(!p)return;
 const flt=e.target.closest('[data-pg-tflt]');
 if(flt){pgThemeFlt=flt.dataset.pgTflt;draw();return}
 const thBtn=e.target.closest('[data-pg-theme]');
 if(thBtn){
  const tk=thBtn.dataset.pgTheme,tv=THEMES[tk];
  if(tv){
   p.palette={_themeKey:tk,bg:tv.bg,side:tv.side,card:tv.card,soft:tv.brownBg,accent:tv.brown,ink:tv.ink,line:tv.line,brownD:tv.brownD,muted:tv.muted,inputBg:tv.inputBg,hoverBg:tv.hoverBg,thBg:tv.thBg,grpBg:tv.grpBg,lineD:tv.lineD};
   store(p);draw();
  }
  return;
 }
 const preBtn=e.target.closest('[data-pre]');
 if(preBtn){const n=preBtn.dataset.pre,c=PRE[n].split(',');p.palette=Object.fromEntries(Object.keys(VARS).map((k,i)=>[k,c[i]]));store(p);draw();return}
 if(e.target.closest('[data-reset]')){p.palette={};delete p.look;store(p);draw()}
});
panel.addEventListener('input',e=>{e.stopPropagation();const p=cur(),d=e.target.dataset;if(d.col){(p.palette=p.palette||{})[d.col]=e.target.value;paint()}});
panel.addEventListener('change',e=>{e.stopPropagation();const p=cur(),d=e.target.dataset;p.look=p.look||{};if(d.opt)p.look[d.opt]=e.target.checked;if('cols'in d)p.look.cols=e.target.value;store(p)});
const DAYS=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],HAB=['Сон (режим)','Вода (норма)','Питание (чистое)','Витамины','Активность / Зарядка','Уход'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const week=()=>{const n=new Date();n.setDate(n.getDate()-(n.getDay()+6)%7);return DAYS.map((t,i)=>{const d=new Date(n);d.setDate(n.getDate()+i);return{t,d:iso(d),n:d.getDate()}})};
const day=r=>recDateKey(r);
const planOn=p=>p&&(p.look&&p.look.planner!=null?p.look.planner:p.id=='P0');
let editing=false;
const NAMES={review:'Обзор недели и месяца',quick:'Быстрый ввод',feed:'Мой день целиком',diary:'Дневник дня',strip:'Лента фото',cards:'Разделы',menu:'Навигация',clock:'Часы',quote:'Цитата',check:'Чек-лист дня',week:'Неделя',habits:'Привычки',cal:'Календарь',gallery:'Вдохновение'};
const WD={review:12,quick:12,strip:12,feed:12,cards:12,diary:12,menu:3,week:9,clock:3,habits:9,quote:3,cal:9,check:3,gallery:12};
const conf=p=>{const c=p.plan=p.plan||{};
if(!c.flow){const u=c.zones?Object.values(c.zones).flat():Object.keys(WD);c.flow=Object.keys(WD).filter(k=>u.includes(k)).map(k=>({k,w:WD[k],h:0}))}
if(!c.hasDiary){c.hasDiary=1;if(!c.flow.some(x=>x.k=='diary'))c.flow.splice(c.flow.findIndex(x=>x.k=='cards')+1,0,{k:'diary',w:12,h:0})}
if(!c.hasFeed){c.hasFeed=1;if(!c.flow.some(x=>x.k=='feed'))c.flow.splice(c.flow.findIndex(x=>x.k=='diary')+1,0,{k:'feed',w:12,h:0})}
if(!c.hasQuick){c.hasQuick=1;if(!c.flow.some(x=>x.k=='quick'))c.flow.unshift({k:'quick',w:12,h:0})}
if(!c.hasReview){c.hasReview=1;if(!c.flow.some(x=>x.k=='review'))c.flow.push({k:'review',w:12,h:0})}
c.ph=c.ph||{strip:['s0','s1','s2','s3','s4'],gallery:['g0','g1','g2','g3','g4','g5','g6','g7']};c.titles=c.titles||{};c.nav=c.nav||PAGES.filter(x=>x.id!=p.id).slice(0,7).map(x=>x.id);c.cards=c.cards||c.nav.slice(0,6);c.check=c.check||[{t:'Мой пункт'}];return c};
const pid_=(p,s)=>'__meta_photo_'+p.id+'_'+s;
const pic=(p,s,cls,z)=>{const r=C.DB.rec[pid_(p,s)],v=r&&r.v||{};return`<div class="ph ${cls||''}" ${editing||!v.src?`data-photo="${s}"`:''}>${v.src?`<img data-slot="${pid_(p,s)}" src="${esc(v.src)}" alt="">`:'<span>＋ фото</span>'}${editing&&z?`<button data-phdel="${s}" data-z="${z}">✕</button>`:''}</div>`};
// Оригиналы лежат в отдельном хранилище без автоочистки; в таблицу уходит только превью
const phDb=()=>new Promise((ok,no)=>{const q=indexedDB.open('lifeos_plan_photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const phPut=async(k,v)=>{const d=await phDb();await new Promise((ok,no)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})};
const phGet=async k=>{const d=await phDb();return new Promise(ok=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok()})};
async function _exportPlanPhotosPayload(){
 try{
  const d=await phDb();
  const keys=await new Promise(ok=>{const q=d.transaction('f').objectStore('f').getAllKeys();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([]);});
  const out={};
  for(const k of keys){
   const item=await phGet(k);
   if(!item||!item.file)continue;
   if(item.file.size>2500000)continue;
   const b64=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result||''));fr.onerror=no;fr.readAsDataURL(item.file);});
   out[String(k)]={stamp:item.stamp||0,dataUrl:b64};
  }
  return out;
 }catch(e){return{};}
}
async function _importPlanPhotosPayload(map){
 if(!map||typeof map!=='object')return 0;
 let n=0;
 for(const[k,val]of Object.entries(map)){
  if(!val||!val.dataUrl)continue;
  try{
   const res=await fetch(val.dataUrl);const blob=await res.blob();
   await phPut(k,{file:blob,stamp:val.stamp||Date.now()});n++;
  }catch(e){}
 }
 return n;
}
const urls=new Map();
async function sharp(el){for(const img of el.querySelectorAll('img[data-slot]')){const k=img.dataset.slot,v=C.DB.rec[k].v,f=await phGet(k);
 if(f&&f.stamp==v.stamp){if(!urls.has(k+v.stamp))urls.set(k+v.stamp,URL.createObjectURL(f.file));img.src=urls.get(k+v.stamp)}
 else if(v.mediaId&&window.MEDIA_LIB){img.dataset.mediaId=v.mediaId;img.dataset.mediaVar='full';MEDIA_LIB.hydrateMediaNodes(APP_CFG)}}}
const preview=file=>new Promise((ok,no)=>{const img=new Image();img.onload=()=>{let w=640,q=.82,u;do{const k=Math.min(1,w/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);u=c.toDataURL('image/jpeg',q);w*=.85;q-=.05}while(u.length>40000);URL.revokeObjectURL(img.src);ok(u)};img.onerror=no;img.src=URL.createObjectURL(file)});
async function pickPhoto(p,s){
 const uploadNew=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const file=i.files[0],k=pid_(p,s),stamp=Date.now();try{
  const src=await preview(file);await phPut(k,{file,stamp});let mediaId='';
  if(window.MEDIA_LIB&&MEDIA_LIB.isTokenValid())try{const r=await MEDIA_LIB.uploadFiles([file],'Moodboards',{APP_CFG,saveAppMeta,toast});mediaId=r[0]&&r[0].mediaId||''}catch(e){console.warn(e)}
  saveMetaRec(k,-8,'_PHOTO','Фото',{src,stamp,mediaId});save();planner()}catch(e){toast('Не получилось сохранить фото','err')}};i.click()};
 if(window.MEDIA_LIB&&PRO&&PRO.UIDialog){
  const useLib=await PRO.UIDialog.confirm('Выбрать уже загруженное фото из Медиатеки Google Drive или загрузить новый файл с устройства?',{
   title:'🖼 Источник фото',okText:'🖼 Из Медиатеки',cancelText:'📁 С устройства'
  });
  if(useLib){
   MEDIA_LIB.openMediaLibraryModal(V6API,{album:'Moodboards',onPick:async(uri)=>{
    const k=pid_(p,s),stamp=Date.now(),mediaId=uri.startsWith('media://')?uri.slice(8):'';
    const src=uri.startsWith('media://')?(await MEDIA_LIB.resolveMediaUrl(mediaId,'thumb',APP_CFG)||''):uri;
    saveMetaRec(k,-8,'_PHOTO','Фото',{src,stamp,mediaId});save();planner();toast('🖼 Фото выбрано из Медиатеки','ok');
   }});
   return;
  }
 }
 uploadNew();
}
let dDate='';
const MOODS=['😞','😕','😐','🙂','🤩'];
const entry=d=>C.list(5).find(r=>day(r)==d&&String(r.v['Название']||'').startsWith('Дневник '));
const mood=r=>r?MOODS.find(m=>String(r.v['Название']).includes(m))||'':'';
const dName=d=>d.split('-').reverse().join('.');
const shift=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return iso(x)};
const makeEntry=d=>entry(d)||C.create(5,{'Название':'Дневник '+dName(d),'Дата':{s:d,e:null}});
const DP={id:'diary'};
const meta=id=>(C.DB.rec[id]||{}).v||{};
const dayMeta=d=>{const v=meta('__meta_day_'+d);return{a:{...v.a},ph:[...(v.ph||[])]}};
const putDay=(d,m)=>saveMetaRec('__meta_day_'+d,-8,'_DAY','День',m);
const questions=()=>meta('__meta_diary_q').list||[{id:'sleep',t:'Сколько часов я спала?'},{id:'energy',t:'Энергия от 1 до 5'},{id:'health',t:'Как самочувствие?'}];
const putQ=list=>{saveMetaRec('__meta_diary_q',-8,'_DAYQ','Вопросы',{list});save();planner()};
function extras(p,d){const m=dayMeta(d),off=p.locked?'disabled':'';
 return questions().map(q=>`<div class="dy-q"><label>${esc(q.t)}<input ${off} data-q="${q.id}" value="${esc(m.a[q.id]||'')}"></label>${editing?`<button data-qedit="${q.id}">✎</button><button data-qdel="${q.id}">✕</button>`:''}</div>`).join('')
 +(p.locked?'':'<button class="dy-add" data-qadd>＋ свой вопрос</button>')
 +`<div class="dy-ph">${m.ph.map(x=>`<div>${pic(DP,x)}${p.locked?'':`<button data-dphdel="${x}" aria-label="Убрать фото">✕</button>`}</div>`).join('')}</div>${p.locked?'':'<button class="dy-add" data-dphadd>＋ фото дня</button>'}`}
function year(d){const y=+d.slice(0,4),names=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'],map={};
 C.list(5).forEach(r=>{if(day(r).startsWith(y+'-')&&mood(r))map[day(r)]=MOODS.indexOf(mood(r))});
 return`<details class="dy-year" ${yearOpen?'open':''}><summary data-year>Настроение за ${y} год</summary><div>${names.map((n,i)=>{const vals=[];const cells=Array.from({length:new Date(y,i+1,0).getDate()},(_,j)=>{const x=iso(new Date(y,i,j+1)),v=map[x];if(v!=null)vals.push(v);return`<button data-dday="${x}" title="${dName(x)} ${v!=null?MOODS[v]:''}" ${v!=null?`class="m${v}"`:''}></button>`}).join('');return`<div class="dy-m"><span>${n}</span>${cells}<em>${vals.length?MOODS[Math.round(vals.reduce((a,b)=>a+b,0)/vals.length)]:''}</em></div>`}).join('')}</div></details>`}
let yearOpen=false;
function diary(p){const d=dDate||iso(new Date()),r=entry(d),v=r?r.v:{},off=p.locked?'disabled':'';
 const past=C.list(5).filter(x=>String(x.v['Название']||'').startsWith('Дневник ')&&day(x)<d&&(day(x).slice(5)==d.slice(5)||day(x)==shift(d,-7)||day(x)==shift(d,-30))).sort((a,b)=>day(b).localeCompare(day(a)));
 return`<div class="dy-nav"><button data-dnav="-1" aria-label="Раньше">‹</button><b>${dName(d)}</b><button data-dnav="1" aria-label="Позже">›</button>${MOODS.map(m=>`<button ${off} class="${mood(r)==m?'on':''}" data-mood="${m}">${m}</button>`).join('')}</div>
 ${[['Краткий итог','Как прошёл день?',5],['Благодарность','За что я благодарна',2],['Вывод дня','Что взять с собой в завтра',2]].map(([f,ph,n])=>`<textarea ${off} data-df="${f}" rows="${n}" placeholder="${ph}" aria-label="${f}">${esc(v[f]||'')}</textarea>`).join('')}
 ${extras(p,d)}
 <button class="dy-add" data-lock>${pinOn(C.DB.rec&&P_MAP[st.page].plan)?'🔒 Закрыть сейчас':'🔒 Защитить PIN'}</button>${pinOn(P_MAP[st.page].plan)?'<button class="dy-add" data-unpin>Убрать защиту дневника</button>':''}
 <div class="dy-strip">${Array.from({length:30},(_,i)=>{const x=shift(iso(new Date()),i-29),e=entry(x);return`<button data-dday="${x}" title="${dName(x)}" class="${x==d?'on':''}">${mood(e)||(e?'✎':'·')}</button>`}).join('')}</div>
 ${year(d)}
 ${past.length?'<h4>Оглянуться назад</h4>'+past.map(x=>`<button class="dy-past" data-dday="${day(x)}"><b>${dName(day(x))}</b> ${mood(x)} ${esc(String(x.v['Краткий итог']||'').slice(0,90))}</button>`).join(''):''}`}
let dQuery='';
// Все записи всех баз, у которых любое поле даты совпадает с выбранным днём
function dayRecords(d){
 const dateFields={},byB={};
 for(let n=1;n<=67;n++){if(!C.base(n))continue;const ds=C.props(n).filter(q=>q.type=='date').map(q=>q.name);if(ds.length)dateFields[n]=ds;}
 const recs=Object.values(C.DB.rec||{});
 for(let i=0;i<recs.length;i++){
  const r=recs[i];if(!r||r.b<1||r.b>67||!r.v||r.v._trashed||r.v._archived)continue;
  const ds=dateFields[r.b];if(!ds)continue;
  if(r.b===5&&String(r.v['Название']||'').startsWith('Дневник '))continue;
  let hit=false;
  for(let j=0;j<ds.length;j++){const fv=r.v[ds[j]];if(fv&&fv.s&&String(fv.s).slice(0,10)===d){hit=true;break;}}
  if(hit)(byB[r.b]=byB[r.b]||[]).push(r);
 }
 const out=[];
 for(let n=1;n<=67;n++){if(byB[n]&&byB[n].length)out.push({n,name:C.base(n).name,list:byB[n]});}
 return out;
}
const line=r=>{const n=r.b,bits=C.props(n).filter(q=>(q.type=='checkbox'&&r.v[q.name]===true)||(q.type=='number'&&r.v[q.name])||q.type=='status'&&r.v[q.name]).slice(0,6).map(q=>q.type=='checkbox'?'✓ '+q.name:q.type=='number'?q.name+': '+r.v[q.name]:r.v[q.name]);
 return`<button class="dy-past" data-rec="${r.id}"><b>${esc(title(r))}</b> <small>${esc(bits.join(' · '))}</small></button>`};
function found(q){q=q.trim().toLowerCase();if(q.length<2)return'';const hits={};
 C.list(5).filter(r=>String(r.v['Название']||'').startsWith('Дневник ')).forEach(r=>{const t=['Краткий итог','Благодарность','Вывод дня'].map(f=>r.v[f]||'').join(' · ');if(t.toLowerCase().includes(q))hits[day(r)]=t});
 Object.values(C.DB.rec).forEach(r=>{if(!String(r.id).startsWith('__meta_day_'))return;const d=r.id.slice(11),t=questions().map(x=>r.v.a&&r.v.a[x.id]?x.t+' '+r.v.a[x.id]:'').filter(Boolean).join(' · ');if(t.toLowerCase().includes(q))hits[d]=(hits[d]?hits[d]+' · ':'')+t});
 const keys=Object.keys(hits).sort().reverse();
 return keys.length?keys.slice(0,50).map(d=>{const t=hits[d],i=Math.max(0,t.toLowerCase().indexOf(q)-30);return`<button class="dy-past" data-dday="${d}"><b>${dName(d)}</b> ${esc(t.slice(i,i+110))}</button>`}).join(''):'<p>Ничего не нашлось</p>'}
function feed(){const d=dDate||iso(new Date()),g=dayRecords(d),total=g.reduce((a,x)=>a+x.list.length,0);
 return`<input class="dy-search" data-find type="search" placeholder="🔍 Искать в дневнике и ответах" value="${esc(dQuery)}"><div class="dy-found">${found(dQuery)}</div>
 <div class="dy-nav"><button data-dnav="-1" aria-label="Раньше">‹</button><b>${dName(d)}</b><button data-dnav="1" aria-label="Позже">›</button><span>${total?'записей: '+total:'в этот день записей нет'}</span></div>
 ${g.map(x=>`<h4>${esc(x.name)}</h4>${x.list.slice(0,20).map(line).join('')}`).join('')}`}
let lastQuick=null;
const num=x=>Number(x.replace(/\s/g,'').replace(',','.'));
function when(t){let d=iso(new Date()),time='',m;
 const cut=re=>{const r=t.match(re);if(r)t=(t.slice(0,r.index)+' '+t.slice(r.index+r[0].length)).replace(/\s+/g,' ').trim();return r};
 if(cut(/(^|\s)послезавтра(?=\s|$)/i))d=shift(d,2);else if(cut(/(^|\s)завтра(?=\s|$)/i))d=shift(d,1);else if(cut(/(^|\s)вчера(?=\s|$)/i))d=shift(d,-1);else cut(/(^|\s)сегодня(?=\s|$)/i);
 if(m=cut(/(^|\s)(\d{1,2})\.(\d{1,2})(\.\d{4})?(?=\s|$)/)){const y=m[4]?m[4].slice(1):d.slice(0,4),x=new Date(+y,m[3]-1,+m[2]);if(x.getMonth()==m[3]-1)d=iso(x)}
 if(m=cut(/(^|\s)(в\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s|$)/i))time=m[3].padStart(2,'0')+':'+m[4];
 return{t,d,time}}
// Разбирает строку и ничего не меняет: возвращает подпись и действие
function parse(raw){const text=raw.trim();if(!text)return null;let m;
 const note=(f,v,label)=>({label:label+' в дневник за сегодня',run(){const d=iso(new Date()),had=entry(d),r=had||makeEntry(d),old=r.v[f]||'';C.setv(r,f,old?old+'\n'+v:v);return()=>had?C.setv(r,f,old):C.del(r.id)}});
 const make=(n,v,label)=>({label,run(){const r=C.create(n,v);return()=>C.del(r.id)}});
 const track=(f,val,label,d)=>({label:label+' · '+dName(d),run(){let r=C.list(3).find(r=>day(r)==d),made=!r;if(made)r=C.create(3,{'Дата (День)':d,'Дата':{s:d,e:null}});const old=r.v[f];C.setv(r,f,val);return()=>made?C.del(r.id):C.setv(r,f,old??'')}});
 if(m=text.match(/^(мысль|идея)[:\s]+(.+)/i))return make(6,{'Название':m[2],'Тип':'Идея','Статус':'Новое'},'Идея во «Входящие»: '+m[2]);
 if(m=text.match(/^(спасибо|благодарность|благодарна)[:\s]+(.+)/i))return note('Благодарность',m[2],'Благодарность');
 if(m=text.match(/^(дневник|день)[:\s]+(.+)/i))return note('Краткий итог',m[2],'Запись');
 const w=when(text);
 if(m=w.t.match(/^(расход|потратила|потратил|доход|получила|получил)\s+(\d[\d\s]*([.,]\d+)?)\s*(.*)$/i)){const type=/^(доход|получил)/i.test(m[1])?'Доход':'Расход',sum=num(m[2]),what=m[4].trim();
  return make(11,{'Название':what||type,'Тип операции':type,'Сумма':sum,'Дата':{s:w.d,e:null},'Статус':'Проведено'},`${type} ${sum}${what?' · '+what:''} · ${dName(w.d)} (счёт и категорию выберите в записи)`)}
 if(/^вода(\s|$)/i.test(w.t))return track('Вода (норма)',true,'Отметить воду',w.d);
 if(m=w.t.match(/^(сон|вес|шаги)\s+(\d[\d\s]*([.,]\d+)?)$/i)){const f={сон:'Часы сна',вес:'Вес (кг)',шаги:'Шаги'}[m[1].toLowerCase()];return track(f,num(m[2]),f+': '+num(m[2]),w.d)}
 if(m=w.t.match(/^(задача|дело|встреча)[:\s]+(.+)/i)){const type=m[1].toLowerCase()=='встреча'?'Событие':'Задача';
  return make(1,{'Название':m[2],'Тип':type,'Статус':'Не начато','Дата':{s:w.d+(w.time?'T'+w.time:''),e:null}},`${type}: ${m[2]} · ${dName(w.d)} ${w.time}`)}
 return make(6,{'Название':text,'Статус':'Новое'},'Во «Входящие»: '+text)}
const pinOn=c=>!!(c.diaryPin&&APP_CFG.pinHash),shut=c=>pinOn(c)&&!st.pinUnlocked.diary;
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>120000&&st.pinUnlocked.diary){st.pinUnlocked.diary=false;planner()}});
const backupOld=()=>{try{return Date.now()-Number(localStorage.getItem('lifeos_last_backup')||0)>7*864e5}catch(e){return false}};
let rvDays=7;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const fnum=x=>{const n=parseFloat(String(x??'').replace(',','.'));return isFinite(n)?n:null};
const r1=x=>x==null?'—':(Math.round(x*10)/10).toLocaleString('ru-RU');
function review(){const today=iso(new Date()),habits=C.props(3).filter(q=>q.type=='checkbox').map(q=>q.name),tr=C.list(3),tasks=C.list(1).filter(r=>r.v['Статус']!='Отменено'),ops=C.list(11).filter(r=>r.v['Статус']=='Проведено');
 const rows=Array.from({length:rvDays},(_,i)=>{const d=shift(today,i-rvDays+1),e=entry(d),a=dayMeta(d).a,t=tr.filter(r=>day(r)==d),m=mood(e);
  return{d,e,mood:m?MOODS.indexOf(m)+1:null,sleep:t.map(r=>fnum(r.v['Часы сна'])).find(x=>x>0)??fnum(a.sleep),energy:fnum(a.energy),hab:habits.filter(h=>t.some(r=>r.v[h]))}});
 const have=k=>rows.map(x=>x[k]).filter(x=>x!=null);
 const chart=(label,k,max)=>`<div class="rv-ch"><b>${label}: ${r1(avg(have(k)))}</b><div>${rows.map(x=>`<button data-dday="${x.d}" title="${dName(x.d)}: ${r1(x[k])}"><i style="height:${x[k]==null?0:Math.min(100,x[k]/max*100)}%"></i></button>`).join('')}</div></div>`;
 const inP=r=>day(r)>=rows[0].d&&day(r)<=today,tk=tasks.filter(inP),sum=t=>ops.filter(r=>inP(r)&&r.v['Тип операции']==t).reduce((a,r)=>a+(fnum(r.v['Сумма'])||0),0);
 const good=rows.filter(x=>x.mood>=4),bad=rows.filter(x=>x.mood&&x.mood<=2),pct=(set,h)=>Math.round(set.filter(x=>x.hab.includes(h)).length/set.length*100)+'%';
 const cmp=good.length&&bad.length?`<table><tr><th></th><th>Хорошие дни (${good.length})</th><th>Трудные (${bad.length})</th></tr>${[['Сон, ч','sleep'],['Энергия','energy']].map(([t,k])=>`<tr><td>${t}</td>${[good,bad].map(z=>`<td>${r1(avg(z.map(x=>x[k]).filter(v=>v!=null)))}</td>`).join('')}</tr>`).join('')}${habits.filter(h=>rows.some(x=>x.hab.includes(h))).map(h=>`<tr><td>${esc(h)}</td><td>${pct(good,h)}</td><td>${pct(bad,h)}</td></tr>`).join('')}</table><p><small>Это совпадения, а не доказанные причины${good.length+bad.length<10?'; дней пока мало':''}.</small></p>`:'<p>Сравнение появится, когда будут отмечены и хорошие, и трудные дни.</p>';
 const thanks=rows.filter(x=>x.e&&x.e.v['Благодарность']).reverse();
 return`<div class="dy-nav">${[[7,'Неделя'],[30,'Месяц']].map(([n,t])=>`<button class="${rvDays==n?'on':''}" data-rv="${n}">${t}</button>`).join('')}<span>${dName(rows[0].d)} — ${dName(today)}</span></div>
 <p>Дел сделано: <b>${tk.filter(r=>r.v['Статус']=='Завершено').length} из ${tk.length}</b> · расходы: <b>${r1(sum('Расход'))}</b> · доходы: <b>${r1(sum('Доход'))}</b></p>
 ${chart('Настроение (1–5)','mood',5)}${chart('Сон, ч','sleep',12)}${chart('Энергия (1–5)','energy',5)}
 <h4>Привычки, дней из ${rvDays}</h4><p>${habits.map(h=>`${esc(h)}: <b>${rows.filter(x=>x.hab.includes(h)).length}</b>`).join(' · ')}</p>
 <h4>Что отличало хорошие дни</h4>${cmp}
 ${thanks.length?'<h4>Благодарности</h4>'+thanks.map(x=>`<button class="dy-past" data-dday="${x.d}"><b>${dName(x.d)}</b> ${esc(x.e.v['Благодарность'])}</button>`).join(''):''}`}
function body(k,p,c){
 if(k=='review')return shut(c)?`<p>🔒 Скрыто PIN-кодом</p><button class="dy-add" data-unlock>Открыть</button>`:review();
 if((k=='diary'||k=='feed')&&shut(c))return`<p>🔒 Скрыто PIN-кодом</p><button class="dy-add" data-unlock>Открыть</button>`;
 if(k=='quick')return`<div class="qk"><input data-quick ${p.locked?'disabled':''} enterkeyhint="done" placeholder="расход 500 еда · задача позвонить завтра 15:00 · мысль: …" aria-label="Быстрый ввод"><button data-qsave ${p.locked?'disabled':''}>Записать</button></div><div class="qk-hint"></div>${lastQuick?`<div class="qk-done">✓ ${esc(lastQuick.label)} <button data-qundo>Отменить</button></div>`:''}`;
 if(k=='feed')return feed();
 if(k=='diary')return diary(p);
 const w=week(),today=iso(new Date()),tasks=C.list(1).filter(r=>r.v['Статус']!='Отменено'),now=new Date(),P=id=>P_MAP[id];
 if(k=='strip')return`<div class="pl-strip">${c.ph.strip.map(s=>pic(p,s,'','strip')).join('')}</div>${editing?'<button data-phadd="strip">＋ место для фото</button>':''}`;
 if(k=='cards')return`<div class="pl-cards">${c.cards.filter(P).map(id=>`<div>${pic(p,'c'+id,'arch')}<a data-go="${esc(id)}">${esc(P(id).title)}</a></div>`).join('')}</div>`;
 if(k=='menu')return editing?PAGES.filter(x=>x.id!=p.id).map(x=>`<label><input type="checkbox" data-nav="${esc(x.id)}" ${c.nav.includes(x.id)?'checked':''}> ${esc(x.title)}</label>`).join(''):c.nav.filter(P).map(id=>`<a data-go="${esc(id)}">${esc(P(id).icon||'')} ${esc(P(id).title)}</a>`).join('');
 if(k=='clock')return`<div class="pl-clock"><b>${String(now.getHours()).padStart(2,'0')}</b><b>${String(now.getMinutes()).padStart(2,'0')}</b></div>`;
 if(k=='quote')return`<blockquote data-quote>${esc(c.quote||'Двигайся каждый день, даже понемногу.')}</blockquote>`;
 if(k=='check')return c.check.map((x,i)=>`<label><input type="checkbox" data-ci="${i}" ${x.done==today?'checked':''}> <span>${esc(x.t)}</span>${editing?`<button data-cdel="${i}">✕</button>`:''}</label>`).join('')+'<button data-cadd>＋ пункт</button>';
 if(k=='week')return`<div class="pl-week">${w.map(x=>`<div class="pl-day ${x.d==today?'now':''}"><h4>${x.t} ${x.n}</h4>${tasks.filter(r=>day(r)==x.d).map(r=>`<label><input type="checkbox" data-task="${r.id}" ${r.v['Статус']=='Завершено'?'checked':''}><span>${esc(title(r))}</span></label>`).join('')}<button data-add="${x.d}">＋ задача</button></div>`).join('')}</div>`;
 if(k=='habits'){const tr=C.list(3);return`<table><tr><th></th>${w.map(x=>`<th>${x.t}</th>`).join('')}</tr>${C.props(3).filter(q=>q.type=='checkbox').map(q=>`<tr><td>${esc(q.name)}</td>${w.map(x=>`<td><button class="dot ${tr.some(r=>day(r)==x.d&&r.v[q.name])?'on':''}" data-hab="${esc(q.name)}" data-d="${x.d}" aria-label="${esc(q.name)} ${x.t}"></button></td>`).join('')}</tr>`).join('')}</table>`}
 if(k=='cal'){const y=now.getFullYear(),m=now.getMonth(),skip=(new Date(y,m,1).getDay()+6)%7,len=new Date(y,m+1,0).getDate();return`<div class="pl-cal">${DAYS.map(d=>`<b>${d}</b>`).join('')}${'<i></i>'.repeat(skip)}${Array.from({length:len},(_,i)=>{const d=iso(new Date(y,m,i+1));return`<button data-add="${d}" class="${d==today?'now':''}">${i+1}${tasks.filter(r=>day(r)==d).slice(0,3).map(r=>`<small>${esc(title(r))}</small>`).join('')}</button>`}).join('')}</div>`}
 if(k=='gallery')return`<div class="pl-gal">${c.ph.gallery.map(s=>pic(p,s,'','gallery')).join('')}</div>${editing?'<button data-phadd="gallery">＋ место для фото</button>':''}`;
}
function planner(){
 const p=cur(),m=document.querySelector('#main');if(!m)return;m.querySelector('#plan')?.remove();
 m.querySelectorAll('.pl-off').forEach(x=>x.classList.remove('pl-off'));
 if(!planOn(p)||m.querySelector('.pin-gate'))return;
 if(p.locked)editing=false;
 const c=conf(p),el=document.createElement('section');el.id='plan';el.className=(editing?'edit ':'')+(c.compact?'pl-compact':'');
 const block=x=>{const k=x.k;return`<div class="pl-box b-${k}" data-k="${k}" style="--w:${x.w};min-height:${x.h}px"><h3 data-title="${k}">${esc(c.titles[k]||NAMES[k])}</h3>${editing?`<div class="pl-tools"><button class="grip" data-drag="${k}">✥ тащить</button><button data-del="${k}">✕ убрать</button></div>`:''}${body(k,p,c)}${editing?`<i class="size" data-size="${k}">◢</i>`:''}</div>`};
 el.innerHTML=(backupOld()?'<div class="bk-warn">💾 Резервная копия не скачивалась больше недели <button data-backup>Скачать</button></div>':'')+`<div class="pl-bar"><button data-compact title="Компактный вид для телефона">${c.compact?'📱 Обычный':'📱 Компакт'}</button>${p.locked?'':`<button data-edit>${editing?'✓ Готово':'✏️ Изменить'}</button>`}${editing?`<button data-old>${c.old?'Скрыть':'Показать'} старые блоки</button>`+Object.keys(NAMES).filter(k=>!c.flow.some(x=>x.k==k)).map(k=>`<button data-restore="${k}">＋ ${NAMES[k]}</button>`).join(''):''}</div>`+c.flow.map(block).join('');
 const t1=m.querySelector('h1');let at=t1;if(at&&at.parentElement!==m)at=at.parentElement;at?at.after(el):m.prepend(el);
 if(!c.old){for(let a=el;a&&a!==m;a=a.parentElement)for(let n=a.nextElementSibling;n;n=n.nextElementSibling)n.classList.add('pl-off');m.querySelectorAll('.pcover,.picon-ov').forEach(x=>x.classList.add('pl-off'))}
 const done=()=>{store(p);planner()},redo=()=>{save();all()};
 const ask=async(t,v)=>await PRO.UIDialog.prompt(t,{title:t,okText:'Сохранить',value:v,defaultValue:v});
 el.onchange=e=>{e.stopPropagation()};
 let timer;const submit=()=>{const i=el.querySelector('[data-quick]'),a=i&&!p.locked&&parse(i.value);if(!a)return;lastQuick={label:a.label,undo:a.run()};save();all();document.querySelector('#plan [data-quick]')?.focus()};
 el.onkeydown=e=>{if('quick'in e.target.dataset&&e.key=='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();submit()}};
 el.oninput=e=>{if('quick'in e.target.dataset){e.stopPropagation();const a=parse(e.target.value);el.querySelector('.qk-hint').textContent=a?'→ '+a.label:'';return}
  if('find'in e.target.dataset){e.stopPropagation();dQuery=e.target.value;el.querySelector('.dy-found').innerHTML=found(dQuery);return}
  const q=e.target.dataset.q;
  if(q&&!p.locked){e.stopPropagation();const d=dDate||iso(new Date()),m=dayMeta(d);m.a[q]=e.target.value;putDay(d,m);clearTimeout(timer);timer=setTimeout(save,700);return}
  const f=e.target.dataset.df;if(!f||p.locked)return;e.stopPropagation();C.setv(makeEntry(dDate||iso(new Date())),f,e.target.value);clearTimeout(timer);timer=setTimeout(save,700)};
 sharp(el);
 el.onpointerdown=e=>{const d=e.target.dataset,k=d.drag||d.size;if(!k)return;e.preventDefault();
  const box=el.querySelector(`[data-k="${k}"]`),x=c.flow.find(x=>x.k==k),col=el.clientWidth/12,sx=e.clientX,sy=e.clientY,w=box.offsetWidth,hh=box.offsetHeight;
  const move=v=>{if(d.size){x.w=Math.max(2,Math.min(12,Math.round((w+v.clientX-sx)/col)));x.h=Math.max(0,Math.round(hh+v.clientY-sy));box.style.setProperty('--w',x.w);box.style.minHeight=x.h+'px'}
   else{const o=document.elementFromPoint(v.clientX,v.clientY)?.closest('#plan [data-k]');if(o&&o!==box){const after=box.compareDocumentPosition(o)&4;after?o.after(box):o.before(box)}
    if(v.clientY<70)scrollBy(0,-14);if(v.clientY>innerHeight-70)scrollBy(0,14)}};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!d.size)c.flow=[...el.querySelectorAll('[data-k]')].map(n=>c.flow.find(y=>y.k==n.dataset.k));done()};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)};
 el.onclick=async e=>{e.stopPropagation();const t=e.target.closest('[data-photo]');if(t&&!e.target.dataset.phdel)return pickPhoto(t.closest('.dy-ph')?DP:p,t.dataset.photo);
  if(e.target.closest('[data-year]')){yearOpen=!e.target.closest('details').open;return}
  const d=e.target.dataset;
  const cd=dDate||iso(new Date()),dd=e.target.closest('[data-dday]');
  const k=e.target.dataset,rc=e.target.closest('[data-rec]');
  const askPin=async t=>String(await ask(t,'')||'').trim();
  if('backup'in k){let x=document.getElementById('exp');const tmp=!x;if(tmp){x=document.createElement('button');x.id='exp';x.hidden=true;document.body.append(x)}x.click();if(tmp)x.remove();setTimeout(planner,800)}
  else if('unlock'in k){const v=await askPin('PIN (4 цифры)');if(!v)return;if(await verifyAndUpgradePin(v)){st.pinUnlocked.diary=true;planner()}else toast('Неверный PIN','err')}
  else if('lock'in k){if(!APP_CFG.pinHash){const v=await askPin('Придумайте PIN из 4 цифр');if(!v)return;if(!/^\d{4}$/.test(v))return toast('Нужно 4 цифры','err');APP_CFG.pinHash=V6.hashPinSecure?await V6.hashPinSecure(v):V6.hashPin(v);saveAppMeta()}c.diaryPin=true;st.pinUnlocked.diary=false;done()}
  else if('unpin'in k){c.diaryPin=false;done()}
  else if(e.target.closest('[data-rv]')){rvDays=+e.target.closest('[data-rv]').dataset.rv;planner()}
  else if('qsave'in k)submit();
  else if('qundo'in k){if(lastQuick){lastQuick.undo();lastQuick=null;save();all()}}
  else if(rc){st.open=rc.dataset.rec;all()}
  else if(dd){dDate=dd.dataset.dday;planner()}
  else if('dphadd'in k){const m=dayMeta(cd),x='d'+cd+'_'+Date.now().toString(36);m.ph.push(x);putDay(cd,m);save();pickPhoto(DP,x)}
  else if(k.dphdel){const m=dayMeta(cd);m.ph=m.ph.filter(x=>x!=k.dphdel);putDay(cd,m);save();planner()}
  else if('qadd'in k){const v=await ask('Новый вопрос','');if(v&&v.trim())putQ([...questions(),{id:'q'+Date.now().toString(36),t:v.trim()}])}
  else if(k.qedit){const l=questions(),q=l.find(x=>x.id==k.qedit),v=await ask('Вопрос',q.t);if(v&&v.trim()){q.t=v.trim();putQ(l)}}
  else if(k.qdel){putQ(questions().filter(x=>x.id!=k.qdel))}
  else if(d.dnav){dDate=shift(cd,+d.dnav);planner()}
  else if(d.mood){if(p.locked)return;const r=makeEntry(cd);C.setv(r,'Название','Дневник '+dName(cd)+' '+d.mood);save();planner()}
  else if('compact'in d){c.compact=!c.compact;done()}
  else if('edit'in d){editing=!editing;planner()}
  else if('old'in d){c.old=!c.old;done()}
  else if(d.del){c.flow=c.flow.filter(x=>x.k!=d.del);done()}
  else if(d.restore){c.flow.push({k:d.restore,w:WD[d.restore],h:0});done()}
  else if(d.phadd){c.ph[d.phadd].push('x'+Date.now().toString(36));done()}
  else if(d.phdel){c.ph[d.z]=c.ph[d.z].filter(s=>s!=d.phdel);done()}
  else if(d.nav){c.nav=e.target.checked?[...c.nav,d.nav]:c.nav.filter(x=>x!=d.nav);c.cards=c.nav.slice(0,6);done()}
  else if(editing&&(d.title||'quote'in d)){const v=await ask(d.title?'Название блока':'Цитата',e.target.textContent);if(v&&v.trim()){if(d.title)c.titles[d.title]=v.trim();else c.quote=v.trim();done()}}
  else if('cadd'in d){const v=await ask('Новый пункт','');if(v&&v.trim()){c.check.push({t:v.trim()});done()}}
  else if(d.cdel){c.check.splice(+d.cdel,1);done()}
  else if(d.ci){c.check[+d.ci].done=e.target.checked?iso(new Date()):'';store(p)}
  else if(d.go){editing=false;st.view='page';st.page=d.go;all()}
  else if(d.task){C.setv(C.DB.rec[d.task],'Статус',e.target.checked?'Завершено':'Не начато');redo()}
  else if(d.hab){const r=ensureDayTracker(3,d.d);C.setv(r,d.hab,!r.v[d.hab]);redo()}
  else{const a=e.target.closest('[data-add]');if(a){const v=await ask('Задача на '+a.dataset.add,'');if(v&&v.trim()){C.create(1,{'Название':v.trim(),'Дата':{s:a.dataset.add,e:null},'Статус':'Не начато','Тип':'Задача'});redo()}}}};
}
const KEY='lifeos_view_state',F=['sort','colW','vFilter','bmode'];
try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');F.forEach(k=>{if(j[k]!=null)st[k]=j[k]})}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(F.map(k=>[k,st[k]]))))}catch(e){}};
addEventListener('pagehide',keep);
let ready=false;
const here=()=>'#'+(st.view=='base'?'b'+st.b:st.page);
function go(){const h=decodeURIComponent(location.hash.slice(1))||'P0';const m=h.match(/^b(\d+)$/);if(m&&C.base(+m[1])){st.view='base';st.b=+m[1]}else if(P_MAP[h]){st.view='page';st.page=h}else return;all(true)}
const orig=applyBg;
applyBg=function(x){orig(x);paint();setTimeout(planner,0);keep();if(ready&&location.hash!=here()){history.pushState(null,'',here());panel.hidden=true}};
addEventListener('popstate',go);
const start=location.hash;
setTimeout(()=>{if(start){history.replaceState(null,'',start);go()}ready=true;paint();planner()},900);
})();
})();

// === VISUAL CANVAS EVENT HANDLERS (v6.4.4) ===
document.addEventListener('click', async e => {
 const pg = e.target.closest('[data-pgrid]');
 if (pg) {
  const [pid, cols] = pg.dataset.pgrid.split('|');
  const p = P_MAP[pid]; if (!p) return;
  p.gridCols = Number(cols) || 1;
  savePageMeta(p.id); all(); toast('📐 Сетка страницы: ' + p.gridCols + ' кол.', 'ok'); return;
 }
 const ab = e.target.closest('[data-paddblk]');
 if (ab) {
  const [pid, kind] = ab.dataset.paddblk.split('|');
  const p = P_MAP[pid]; if (!p) return;
  p.blocks = p.blocks || [];
  if (kind === 'photo_strip') p.blocks.unshift({type:'photo_strip', title:'Фото-лента', images:['','','',''], layout:{align:'full',width:'100%',spanAll:true}});
  else if (kind === 'photo_cards') p.blocks.unshift({type:'photo_cards', title:'Карточки разделов', items:(p.links||['P1','P2','P3','P4','P5','P7']).slice(0,6).map(id=>({page:id,img:''})), layout:{align:'full',width:'100%',spanAll:true}});
  else if (kind === 'flip_clock') p.blocks.unshift({type:'flip_clock', title:'Флип-часы', layout:{align:'center',width:'48%'}});
  else if (kind === 'quote_card') {
   const txt = await PRO.UIDialog.prompt('Текст цитаты или аффирмации:', {title:'✨ Новая цитата', defaultValue:'Тихая дисциплина и бережный ритм каждого дня.'});
   if (txt === null) return;
   p.blocks.unshift({type:'quote_card', title:'Цитата', text:txt, layout:{align:'center',width:'60%'}});
  }
  savePageMeta(p.id); all(); toast('＋ Блок добавлен — можно перетащить и настроить ширину', 'ok'); return;
 }
 const bl = e.target.closest('[data-blay]');
 if (bl) {
  const [pid, idxS, prop, val] = bl.dataset.blay.split('|');
  const p = P_MAP[pid], b = p && p.blocks && p.blocks[Number(idxS)]; if (!b) return;
  b.layout = b.layout || {};
  if (prop === 'align') {
   b.layout.align = val;
   if (val === 'full') b.layout.width = '100%';
   else if (!b.layout.width || b.layout.width === '100%') b.layout.width = '60%';
  } else if (prop === 'span') {
   b.layout.spanAll = !b.layout.spanAll;
  }
  savePageMeta(p.id); all(); return;
 }
 const bd = e.target.closest('[data-pblk-del]');
 if (bd) {
  const [pid, idxS] = bd.dataset.pblkDel.split('|');
  const p = P_MAP[pid]; if (!p || !p.blocks) return;
  const ok = await PRO.UIDialog.confirm('Удалить этот блок со страницы?', {title:'Удаление блока', okText:'Удалить', danger:true});
  if (!ok) return;
  p.blocks.splice(Number(idxS), 1);
  savePageMeta(p.id); all(); toast('Блок удалён', 'ok'); return;
 }
 const cm = e.target.closest('[data-pcov-media]');
 if (cm && window.MEDIA_LIB) {
  const pid = cm.dataset.pcovMedia, p = P_MAP[pid]; if (!p) return;
  MEDIA_LIB.openMediaLibraryModal(V6API, {album:'Covers', onPick:(uri)=>{p.cover=uri;p.coverH=180;savePageMeta(p.id);all();toast('🖼 Обложка обновлена','ok');}});
  return;
 }
 const cc = e.target.closest('[data-pcov-clear]');
 if (cc) {
  const pid = cc.dataset.pcovClear, p = P_MAP[pid]; if (!p) return;
  p.cover = ''; savePageMeta(p.id); all(); toast('Обложка убрана', 'ok'); return;
 }
 const sp = e.target.closest('[data-strip-pick]');
 if (sp && window.MEDIA_LIB) {
  const [key, idxS] = sp.dataset.stripPick.split('|');
  const m = key.match(/^(.+)_(\d+)$/); if (!m) return;
  const p = P_MAP[m[1]], b = p && p.blocks && p.blocks[Number(m[2])]; if (!b) return;
  MEDIA_LIB.openMediaLibraryModal(V6API, {album:'Moodboards', onPick:(uri)=>{b.images=b.images||['','','',''];b.images[Number(idxS)]=uri;savePageMeta(p.id);all();toast('🖼 Фото добавлено в ленту','ok');}});
  return;
 }
 const pc = e.target.closest('[data-pcard-pick]');
 if (pc && window.MEDIA_LIB) {
  const [key, idxS] = pc.dataset.pcardPick.split('|');
  const m = key.match(/^(.+)_(\d+)$/); if (!m) return;
  const p = P_MAP[m[1]], b = p && p.blocks && p.blocks[Number(m[2])]; if (!b) return;
  MEDIA_LIB.openMediaLibraryModal(V6API, {album:'Covers', onPick:(uri)=>{if(b.items&&b.items[Number(idxS)]){b.items[Number(idxS)].img=uri;savePageMeta(p.id);all();toast('🖼 Фото карточки обновлено','ok');}}});
  return;
 }
});
document.addEventListener('change', e => {
 const bw = e.target.closest('[data-blay-w]');
 if (bw) {
  const [pid, idxS] = bw.dataset.blayW.split('|');
  const p = P_MAP[pid], b = p && p.blocks && p.blocks[Number(idxS)]; if (!b) return;
  b.layout = b.layout || {};
  b.layout.width = bw.value;
  if (bw.value === '100%') b.layout.align = 'full';
  else if (!b.layout.align || b.layout.align === 'full') b.layout.align = 'center';
  savePageMeta(p.id); all();
 }
});


document.addEventListener('dragstart',e=>{
 const el=e.target.closest('[data-drag-rec]');
 if(!el||e.target.closest('button,input,select,a'))return;
 const[id,scopeKey]=el.dataset.dragRec.split('|');
 st.dragRec={kind:'rec',id,scopeKey};
 el.classList.add('dragging');
 try{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';}catch(err){}
});
document.addEventListener('dragover',e=>{
 if(!st.dragRec||st.dragRec.kind!='rec')return;
 const tgt=e.target.closest('[data-drag-rec]');
 if(!tgt)return;
 e.preventDefault();
 try{e.dataTransfer.dropEffect='move';}catch(err){}
 $$('.drag-over').forEach(x=>{if(x!==tgt)x.classList.remove('drag-over');});
 tgt.classList.add('drag-over');
});
document.addEventListener('drop',e=>{
 if(!st.dragRec||st.dragRec.kind!='rec')return;
 const tgt=e.target.closest('[data-drag-rec]');
 $$('.dragging,.drag-over').forEach(x=>x.classList.remove('dragging','drag-over'));
 const dragId=st.dragRec.id,scopeKey=st.dragRec.scopeKey;
 st.dragRec=null;
 if(!tgt)return;
 e.preventDefault();
 const targetId=tgt.dataset.dragRec.split('|')[0];
 if(!targetId||targetId===dragId)return;
 const rect=tgt.getBoundingClientRect();
 const after=(e.clientY-rect.top)>(rect.height/2);
 const container=tgt.parentElement;
 const visIds=container?Array.from(container.querySelectorAll('[data-drag-rec]')).map(x=>x.dataset.dragRec.split('|')[0]):[];
 C.snap('Перестановка записей');
 _applyManualOrderAfterDrop(dragId,targetId,after,scopeKey,visIds);
 toast('↕ Порядок записей сохранён','ok');
 renderMainOnly(true);
});


// Touch/pointer drag-and-drop for records in table/list/gallery (iOS Safari)
let _recTouch=null;
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 const el=e.target.closest('[data-drag-rec]');
 if(!el||e.target.closest('button,input,select,a'))return;
 const sx=e.clientX,sy=e.clientY;
 const timer=setTimeout(()=>{
  const[id,scopeKey]=el.dataset.dragRec.split('|');
  const ghost=document.createElement('div');
  ghost.className='touch-ghost';
  ghost.textContent=(el.textContent||'').trim().slice(0,42);
  ghost.style.left=(sx-40)+'px';ghost.style.top=(sy-24)+'px';
  document.body.appendChild(ghost);
  _recTouch={id,scopeKey,el,ghost};
  el.classList.add('dragging');
  if(navigator.vibrate)try{navigator.vibrate(25);}catch(x){}
 },350);
 const cancel=()=>{clearTimeout(timer);document.removeEventListener('pointermove',chk);document.removeEventListener('pointerup',cancel);document.removeEventListener('pointercancel',cancel);};
 const chk=(ev)=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>12)cancel();};
 document.addEventListener('pointermove',chk,{passive:true});
 document.addEventListener('pointerup',cancel,{once:true});
 document.addEventListener('pointercancel',cancel,{once:true});
},{passive:true});

document.addEventListener('pointermove',e=>{
 if(!_recTouch)return;
 e.preventDefault();
 _recTouch.ghost.style.left=(e.clientX-40)+'px';
 _recTouch.ghost.style.top=(e.clientY-24)+'px';
 $$('.drag-over').forEach(x=>x.classList.remove('drag-over'));
 const hit=document.elementFromPoint(e.clientX,e.clientY);
 const tgt=hit&&hit.closest('[data-drag-rec]');
 if(tgt)tgt.classList.add('drag-over');
},{passive:false});

document.addEventListener('pointerup',e=>{
 if(!_recTouch)return;
 const d=_recTouch;_recTouch=null;
 d.ghost.remove();d.el.classList.remove('dragging');
 $$('.drag-over').forEach(x=>x.classList.remove('drag-over'));
 const hit=document.elementFromPoint(e.clientX,e.clientY);
 const tgt=hit&&hit.closest('[data-drag-rec]');
 if(!tgt)return;
 const targetId=tgt.dataset.dragRec.split('|')[0];
 if(!targetId||targetId===d.id)return;
 const rect=tgt.getBoundingClientRect();
 const after=(e.clientY-rect.top)>(rect.height/2);
 const container=tgt.parentElement;
 const visIds=container?Array.from(container.querySelectorAll('[data-drag-rec]')).map(x=>x.dataset.dragRec.split('|')[0]):[];
 C.snap('Перестановка записей');
 _applyManualOrderAfterDrop(d.id,targetId,after,d.scopeKey,visIds);
 toast('↕ Порядок записей сохранён','ok');
 renderMainOnly(true);
});


let _lastV6ModalSnap=null;

// === LIFE OS v6.8.0 · UNIFIED RUNTIME HOOKS (CONSOLIDATED EVENTS & RESILIENCE) ===
(function(){
 const NAV_KEY='lifeos_nav_state';
 const VPREF_KEY='lifeos_db_view_prefs';
 let panelDirty=false;
 const selectedIds=new Set();
 const busyBtns=new WeakSet();

 try{if(localStorage.getItem('lifeos_nav_compact')==='1')document.body.classList.add('nav-compact');}catch(e){}

 const saveNavState=()=>{
  try{
   const openPanels={
    peek:!!(document.getElementById('panel')&&document.getElementById('panel').classList.contains('on')),
    ai:!!(document.getElementById('ai-drawer')&&document.getElementById('ai-drawer').classList.contains('on')),
    studio:!!(document.getElementById('ap-studio')&&document.getElementById('ap-studio').classList.contains('on'))
   };
   sessionStorage.setItem(NAV_KEY,JSON.stringify({openPanels,ts:Date.now()}));
  }catch(e){}
 };

 const markDirty=()=>{
  panelDirty=true;
  const b=document.querySelector('#panel .ph b');
  if(b&&!b.querySelector('.dirty-dot')){
   const d=document.createElement('span');
   d.className='dirty-dot';d.title='Есть несохранённые изменения';
   b.appendChild(d);
  }
 };
 const clearDirty=()=>{
  panelDirty=false;
  document.querySelectorAll('#panel .dirty-dot').forEach(el=>el.remove());
 };
 const syncSelClasses=()=>{
  document.querySelectorAll('.be-blk').forEach(el=>{
   const id=el.dataset.bid||el.dataset.idx||'';
   el.classList.toggle('be-sel',id!==''&&selectedIds.has(String(id)));
  });
 };

 // 1. Unified capture-phase click dispatcher
 document.addEventListener('click',async e=>{
  const t=e.target;
  if(!t||!t.closest)return;

  // 1a. Prevent accidental double-click on action & automation buttons
  const actBtn=t.closest('[data-rbtn],[data-run-srv],[data-pbtn]');
  if(actBtn){
   if(busyBtns.has(actBtn)){e.preventDefault();e.stopImmediatePropagation();return;}
   busyBtns.add(actBtn);
   setTimeout(()=>busyBtns.delete(actBtn),900);
  }

  // 1b. Snapshot v6 modal before close
  if(t.closest('[data-v6close]')){
   const m=$('#v6modal'),box=$('#v6modal_box');
   if(m&&box&&m.classList.contains('on')&&box.innerHTML.trim()){
    _lastV6ModalSnap={html:box.innerHTML,maxWidth:box.style.maxWidth||'',ts:Date.now()};
   }
  }

  // 1c. Record peek dirty-state close guard
  if(t.closest('#panel #x')&&panelDirty){
   e.preventDefault();e.stopImmediatePropagation();
   const ok=(window.V64PRO&&V64PRO.UIDialog)?await V64PRO.UIDialog.confirm('В карточке есть несохранённые правки. Закрыть без сохранения?',{title:'Несохранённые изменения',okText:'Закрыть',cancelText:'Остаться'}):confirm('Закрыть карточку без сохранения?');
   if(!ok)return;
   clearDirty();
   if(window.CORE&&CORE.flushSave)try{await CORE.flushSave();}catch(err){}
   const p=document.getElementById('panel');if(p){p.className='';p.innerHTML='';}
   const pov=document.getElementById('panel-ov');if(pov)pov.className='';
   return;
  }

  // 1d. Block editor multi-select with Shift/Ctrl/Meta click
  const rail=t.closest('.be-rail,.be-grip');
  if(rail){
   const blk=rail.closest('.be-blk');
   const id=blk?String(blk.dataset.bid||blk.dataset.idx||''):'';
   if(id){
    if(e.shiftKey||e.metaKey||e.ctrlKey){
     if(selectedIds.has(id))selectedIds.delete(id);else selectedIds.add(id);
     syncSelClasses();
    }else if(selectedIds.size){
     selectedIds.clear();syncSelClasses();
    }
   }
  }

  // 1e. Flush pending editor text & animate page switch
  const isNav=!!(t.closest('[data-page]')||t.closest('[data-b]')||t.id==='nav_back'||t.id==='nav_fwd');
  if(isNav||t.closest('[data-r]')){
   const active=document.activeElement;
   if(active&&active.closest&&active.closest('#panel')&&(active.dataset.body||active.classList.contains('be-inp'))){
    active.dispatchEvent(new Event('change',{bubbles:true}));
   }
  }
  if(isNav){
   const mn=document.getElementById('main');
   if(mn)mn.classList.add('is-switching');
   setTimeout(()=>{if(mn)mn.classList.remove('is-switching');saveNavState();},160);
  }

  // 1f. Flush DB builder config persistence
  if(t.closest('#pd_save,#bb_save_meta,[data-tpl-save],[data-cv-save],[data-rl-add],[data-rl-del],[data-rl-mv]')){
   setTimeout(()=>{try{if(typeof SaveMgr!=='undefined'&&SaveMgr.flush)SaveMgr.flush();}catch(err){}},80);
  }
 },true);

 // 2. Unified bubble-phase click dispatcher
 document.addEventListener('click',e=>{
  const t=e.target;if(!t)return;
  if(t.id==='nav_compact_tog'){
   document.body.classList.toggle('nav-compact');
   try{localStorage.setItem('lifeos_nav_compact',document.body.classList.contains('nav-compact')?'1':'0');}catch(err){}
   toast(document.body.classList.contains('nav-compact')?'Компактное меню включено':'Обычное меню','ok');
   return;
  }
  if(t.id==='cmt_add'||(t.closest&&t.closest('[data-bmode-t]'))){
   clearDirty();
  }
 });

 // 3. Unified input / change handlers (dirty tracking, DB view prefs, bulk highlight)
 document.addEventListener('input',e=>{
  if(e.target&&e.target.closest&&e.target.closest('#panel'))markDirty();
 },true);

 document.addEventListener('change',e=>{
  const t=e.target;if(!t)return;
  if(t.closest&&t.closest('#panel'))markDirty();
  if(t.id==='bmode'){
   try{
    const prefs=JSON.parse(localStorage.getItem(VPREF_KEY)||'{}')||{};
    const m=String(t.value||'');
    if(m){prefs._lastMode=m;localStorage.setItem(VPREF_KEY,JSON.stringify(prefs));}
   }catch(err){}
  }
  if(t.matches&&t.matches('input[data-bsel],#bulk_all')){
   document.querySelectorAll('tr[data-r]').forEach(tr=>{
    const cb=tr.querySelector('input[data-bsel]');
    tr.classList.toggle('selected',!!(cb&&cb.checked));
   });
  }
  if(t.dataset&&(t.dataset.vf||t.id==='tl_scale')){
   try{
    const cur=JSON.parse(sessionStorage.getItem('lifeos_v_prefs')||'{}');
    if(t.dataset.vf)cur[t.dataset.vf]=t.value;
    if(t.id==='tl_scale')cur._tlScale=t.value;
    sessionStorage.setItem('lifeos_v_prefs',JSON.stringify(cur));
   }catch(err){}
  }
 },true);

 // 4. Unified keyboard shortcuts (editor formatting + Escape handling)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(selectedIds.size){selectedIds.clear();syncSelClasses();}
   const ai=document.getElementById('ai-drawer');
   if(ai&&ai.classList.contains('on')){ai.classList.remove('on');e.stopPropagation();}
   return;
  }
  const target=e.target;
  if(!target||!target.closest||!target.closest('#panel'))return;
  const isEd=(target.tagName==='TEXTAREA'||target.tagName==='INPUT')&&(target.dataset.body||target.classList.contains('be-inp'));
  if(!isEd||e.altKey||!(e.metaKey||e.ctrlKey))return;
  const k=e.key.toLowerCase();
  if(!{b:1,i:1,u:1,k:1}[k])return;
  const start=target.selectionStart??0,end=target.selectionEnd??0;
  const val=target.value||'',sel=val.slice(start,end);
  const rep=k==='b'?('**'+sel+'**'):k==='i'?('*'+sel+'*'):k==='u'?('<u>'+sel+'</u>'):('['+(sel||'текст')+'](https://)');
  if(rep===sel&&k!=='k')return;
  e.preventDefault();
  target.value=val.slice(0,start)+rep+val.slice(end);
  const nextPos=start+(k==='k'?rep.length-1:rep.length);
  target.setSelectionRange(nextPos,nextPos);
  target.dispatchEvent(new Event('input',{bubbles:true}));
 });

 // 5. Hash switch transition, visibility dirty clear, image error fallback & toast dedup
 window.addEventListener('hashchange',()=>{
  const mn=document.getElementById('main');
  if(mn){mn.classList.add('is-switching');requestAnimationFrame(()=>setTimeout(()=>mn.classList.remove('is-switching'),140));}
 });
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&panelDirty)clearDirty();});
 document.addEventListener('error',e=>{
  const el=e.target;
  if(el&&el.tagName==='IMG'&&el.closest('.mfile-item,.img-blk,.rb-box')&&!el.dataset.errShown){
   el.dataset.errShown='1';el.style.opacity='0.55';
  }
 },true);

 const recentToasts=new Map();
 const toastsEl=document.getElementById('toasts');
 if(toastsEl&&typeof MutationObserver!=='undefined'){
  new MutationObserver(muts=>{
   const now=Date.now();
   muts.forEach(m=>m.addedNodes.forEach(node=>{
    if(!node||node.nodeType!==1||!node.classList.contains('toast'))return;
    const key=(node.textContent||'').trim()+'|'+node.className;
    const prev=recentToasts.get(key)||0;
    if(now-prev<2500){node.remove();}
    else{
     recentToasts.set(key,now);
     if(recentToasts.size>40){for(const[k,ts]of recentToasts){if(now-ts>5000)recentToasts.delete(k);}}
    }
   }));
  }).observe(toastsEl,{childList:true});
 }
})();


// === LIFE OS v7.2.4 · RESILIENT CLICK & ERROR GUARD ===
(function(){
  if (window.__losV724Guard) return;
  window.__losV724Guard = true;
  window.addEventListener('error', function(ev){
    try {
      var box = document.getElementById('toasts');
      if (box) {
        var d = document.createElement('div');
        d.className = 'toast err';
        d.textContent = '⚠️ ' + (ev && ev.message ? ev.message : 'Ошибка скрипта');
        box.appendChild(d);
        setTimeout(function(){ d.remove(); }, 4500);
      }
    } catch(e){}
  });
  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t || !t.closest) return;
    var closeBtn = t.closest('#pe_close, #pe_save_all, #bb_close, #ap_close, #ap_close2, #tr_close, #csv_close, #qf_close, #g_close, [data-v6close]');
    if (closeBtn) {
      var modal = closeBtn.closest('.modal');
      if (modal) modal.className = 'modal';
    }
    if (t.closest('#open_tools_hub') && !document.querySelector('#v6modal.on')) {
      if (window.V6PART2 && typeof V6PART2.openToolsHub === 'function') {
        try { V6PART2.openToolsHub(); } catch(err){}
      }
    }
  }, false);
})();
