/* Texts used on several pages */
window.CATS={
 states:{t:'U.S. states',one:'a state',n:50},
 parks:{t:'National parks',one:'a national park',n:64},
 universities:{t:'Universities',one:'a university',n:30},
 companies:{t:'Companies',one:'a company',n:30},
 athletes:{t:'Athletes',one:'an athlete',n:50},
 innovations:{t:'Innovations',one:'an innovation',n:50},
 presidents:{t:'Presidents',one:'a president',n:46},
 art:{t:'Paintings and sculptures',one:'a work of art',n:45}};
window.KINDS={work:'Work',study:'Study',health:'Health',home:'Home',people:'People',rest:'Rest'};
/* the categories above that count as study and work hours at first. Every person can change this on the site. */
window.HOURKINDS=['work','study'];
window.COLORS=['#0A3161','#3D6799','#B31942','#8A5A05','#2F6B4F','#5B6675','#5B3A8C','#0F6674','#9C2B6E','#4A3526'];
window.COLORNAMES=['Navy','Denim','Red','Bronze','Green','Grey','Purple','Teal','Berry','Brown'];
/* Reminders: [name, colour, what a notification says, the usual times to notify] */
window.REMTYPES={assignment:['Assignment','#B31942','due',['3d','1d','3h']],form:['Form','#8A5A05','due',['3d','1d']],todo:['To do','#2F6B4F','due',['0']],appointment:['Appointment','#0A3161','',['1d','1h']]};
/* [on the button, minutes before, days before] */
window.ALERTS={'1w':['1 week before',0,7],'3d':['3 days before',0,3],'1d':['1 day before',0,1],'3h':['3 hours before',180],'1h':['1 hour before',60],'15m':['15 minutes before',15],'0':['On time',0]};
window.REPEATS={week:'Every week',week2:'Every 2 weeks',month:'Every month'};
window.SUBTYPES={course:['Course','Courses'],project:['Project','Projects'],assignment:['Assignment','Assignments']};
window.TIERS=[
 {k:0,min:0,max:30,w:-.5,gems:-3,t:'Below 30%'},
 {k:1,min:30,max:50,w:0,gems:0,t:'30 to 49%'},
 {k:2,min:50,max:75,w:1/3,gems:10,t:'50 to 74%'},
 {k:3,min:75,max:100,w:2/3,gems:20,t:'75 to 99%'},
 {k:4,min:100,max:101,w:1,gems:30,t:'100%'}];
/* a: the hard start, b: the goal, both real, with their years. They move from a to b with your national strength.
   Most grow by a steady rate, as an economy does. Those with lin:1 rise in equal steps. down:1 means that lower is better. */
window.INDICATORS=[
 {t:'Economic output in a year',n:'GDP in 2017 prices',a:.877,ay:1933,b:23.85,by:2025,pre:'$',u:' trillion',d:2,src:'BEA'},
 {t:'Unemployment',a:24.9,ay:1933,b:3.4,by:2023,pre:'',u:'%',d:1,down:1,src:'BLS'},
 {t:'People in poverty',a:22.4,ay:1959,b:10.5,by:2019,pre:'',u:'%',d:1,down:1,src:'Census Bureau'},
 {t:'Life expectancy',a:63.3,ay:1933,b:79,by:2024,pre:'',u:' years',d:1,lin:1,src:'CDC'},
 {t:'Families who own their home',a:43.6,ay:1940,b:69.2,by:2004,pre:'',u:'%',d:1,lin:1,src:'Census Bureau'},
 {t:'Adults who finished high school',a:24.5,ay:1940,b:91.1,by:2021,pre:'',u:'%',d:1,lin:1,src:'NCES'},
 {t:'Inventions patented in a year',a:48774,ay:1933,b:354430,by:2019,pre:'',u:'',d:0,src:'USPTO'},
 {t:'National park visits in a year',a:3.256,ay:1933,b:331.9,by:2024,pre:'',u:' million',d:1,src:'National Park Service'}];
window.indicator=(x,s)=>x.lin?x.a+(x.b-x.a)*s/100:x.a*Math.pow(x.b/x.a,s/100);
/* Names for the stages of national strength */
window.STAGES=[[0,'Hard times','Work is scarce and the country waits for you.'],[20,'Recovery','Factories open again. People are going back to work.'],[40,'Growth','New homes, new schools, new ideas.'],[60,'Boom','The country has not been this busy in a generation.'],[80,'Golden age','Almost everything is close to its best.'],[100,'New records','Past every goal. The country sets records of its own.']];
window.HOLIDAYS={'01-01':"New Year's Day",'01-18':'Martin Luther King Jr. Day','02-15':"Presidents' Day",'05-31':'Memorial Day','06-19':'Juneteenth','07-04':'Independence Day','09-06':'Labor Day','10-11':"Columbus Day and Indigenous Peoples' Day",'11-11':'Veterans Day','11-25':'Thanksgiving','12-25':'Christmas Day'};
/* One line for each day, used in turn */
window.LINES=[
 'Start with the smallest thing on the list. It counts the same.',
 'You do not need a perfect day. You need the next task.',
 'The Wright brothers flew for twelve seconds on their first try. Take your twelve seconds.',
 'If yesterday went badly, it has already been counted. Today is still blank.',
 'Half a list is worth more than no list.',
 'Put the hard thing first and give it the best hour you have.',
 'A river an inch deep still reaches the sea. Keep moving.',
 'Plan less than you think you can do, and then do all of it.',
 'Somebody will see your work before they see your effort. Do it anyway.',
 'The list is a tool, not a judge.',
 'Rest belongs on the list too. Give it a time and keep it.',
 'You have finished hard days before. This one is not stronger than you.',
 'Begin badly if you have to. You can fix a bad start and you cannot fix a blank page.',
 'Ten honest minutes will tell you whether you can do an hour.',
 'Nobody carved a canyon in an afternoon.',
 'Look at the flag. Every stripe in it was one ordinary day.',
 'Ask what this day is for, and write that down first.',
 'If the plan breaks at noon, make a new one at one o’clock.',
 'Being slow is fine. The saguaro needs fifty years for its first arm.',
 'Do one thing today that next month will thank you for.',
 'Courage can be as quiet as opening the document.',
 'A small promise that you keep is better than a large one that you dodge.',
 'Your pace is yours. The road is the same length for everyone.',
 'Good things are being built where nobody is looking.',
 'You can be tired and still be on your way.',
 'Finish the task that has been following you around all week.',
 'Write the time next to it. A task with a time is half done.',
 'Things look worse late at night. Look again in the morning.',
 'Help one person today, and put it on the list so it counts.',
 'There is still time. That has been true every day so far.'];
/* The eagle. It has five moods while it is young. For the two older ages there is one picture each so far.
   To add more, save them as assets/friends/eagle-teen-proud.webp and so on, and put the mood in the list. */
window.EAGLE={ages:[['young',0,'Fledgling'],['teen',100,'Half grown'],['adult',200,'Grown up']],moods:['tired','unsure','steady','proud','flying'],
 have:{young:['tired','unsure','steady','proud','flying'],teen:['steady'],adult:['steady']},
 first:['One down. The first one is the hardest.','Good start. Keep the wind under you.'],half:['More than half of it is behind you.','You are over the ridge now.'],last:['One more, and the card of the day is yours.'],all:['That is the whole list. Finish the day when you are ready.'],
 no:['Noted. Two gems for you.','Written down. The row grows by one.'],yes:['Noted. Thank you for keeping an honest record.','Written down. Tomorrow is a new square.']};
window.HOWDAY={
 great:['It went well','Good. Write down one thing that made it work while you still remember. That note is how a good day becomes a habit.'],
 mixed:['It was mixed','Mixed is what most real progress looks like. Pick the one task that still matters, give it a time tomorrow morning, and let the rest go.'],
 bad:['It went badly','Then it is over, and that is the best thing about it. The most it could cost you was 0.30% and three gems. One full day tomorrow earns back ten times as many gems.'],
 stopped:['I stopped for a while','Welcome back. The days you missed do not need an explanation. Open today, write three small tasks, and finish them. The missed cards will wait for you.']};
window.STORIES=[
 ['Wilma Rudolph and the leg brace','She had polio as a small child and wore a brace until she was twelve. At twenty she won three gold medals in Rome in 1960.'],
 ['Notre Dame and the fire','The main building burned down in April 1879. Three hundred workers put up a new one in time for classes that September.'],
 ['Chester Carlson and twenty refusals','More than twenty companies turned down his copying machine. A small firm said yes, and it later became Xerox.'],
 ['SpaceX and the fourth rocket','The first three launches failed, and there was money for one more. The fourth reached orbit in September 2008.'],
 ['Ulysses Grant on a street corner','A few years before he led the Union armies he was selling firewood in St. Louis. He became president at 46.'],
 ['Cuyahoga, the river that burned','It caught fire more than a dozen times. Today bald eagles nest on its banks inside a national park.']];
window.FAQ=[
 ['When does a day count?','A day counts when you press "Finish the day", or by itself once midnight has passed. Until then you can change anything.'],
 ['What if I write no list at all?','A day without a list counts as 0%. It costs 0.30% and three gems, like any day below 30%.'],
 ['What are gems for?','Press the gem at the top to open the shop. You can buy rewards that you write yourself, a day off, outfits for the eagle, buildings for your town and a parade. Sixty gems, the reward of two full days, open the card of a day that you missed. Cards of days that have not come yet are not for sale.'],
 ['How do I earn gems?','Mostly with real work. A full list of three tasks or more brings 30 gems, and 75% of it brings 20. Every full hour with the focus timer brings 5, and so does a deadline that you wrote down at least a day before and finish in time, up to three a day.'],
 ['Why does a full day need three tasks?','So that one tiny task cannot win a card. A shorter list that is completely done counts like 75%.'],
 ['How does a day off work?','It costs 150 gems. On that day you lose nothing, and your row of full days goes on. Anything you finish still pays. You can use it for today or for one of the last three days, twice in a month.'],
 ['Why are the other timers locked?','You chose one timer, and the others wait until it is finished. You can still change your mind until your first full hour is done. Rounds from a locked timer are kept, and they count when that timer is free.'],
 ['Can my gems go below zero?','No. If a bad day costs more than you have, you stop at zero.'],
 ['How do the indicators grow?','The country starts in hard times, with real figures from the Great Depression and the years after it. A full day moves it one step toward figures that are among the best the real United States has had. 75% of a list is two thirds of a step, half a list is one third, and less than 30% takes half a step back. If you earn nine of every ten steps in your year, all eight indicators reach their goal on December 31. A perfect year goes further and sets new records.'],
 ['Why do some indicators go down?','Because lower is better for them. Unemployment and poverty start high and fall as you get stronger.'],
 ['Can I start later in the year?','Yes. Set your first day in Settings. Days before it do not count against you, and their cards can be opened with gems.'],
 ['Can I correct a past day?','Yes. Open the day from the flag or the calendar and change its list. Gems, indicators and cards are worked out again from your lists.'],
 ['How do I earn a rare card?','Give a task a start and an end, choose a category that counts as study or work, and tick it when it is done. Its time is added to your hours, and every 50 hours turn over one rare card. There are 30, and the last one is at 1,500 hours. Gems cannot open them.'],
 ['Can I change the categories?','Yes. Press “Edit categories” under the box for a new task, or open Settings. You can add, rename, recolor and remove them, and choose which ones count as study and work hours. The report on the Hours page uses the same choice.'],
 ['Can the site remind me when it is closed?','Yes, on an iPhone with the Home Screen app and on a Mac. Press the bell next to Deadlines and appointments on Today. It asks for your permission, and shows how to make the small free server that sends the reminders. Until then they appear while the site is open.'],
 ['Who can read my journal?','Only you. Your answers are kept with your lists: on this device, or in your account when you are signed in. The guided meditations play from YouTube, which can see that you watch them. Your own videos never leave this device.'],
 ['What is the Private tab?','A tracker with one yes-or-no answer a day about masturbation. No adds two gems and yes takes two, and an empty day changes nothing. The answers are kept with your lists and in your backup. They are left out of the progress report and its table.'],
 ['Where is my data?','Without an account, only in this browser on this device. When you sign in with the button at the top, your lists, notes, cards and pictures are also kept in your account and show up on your other devices. You can save a backup in Settings either way.']];

/* The eagle's wardrobe: file, name, price, how much bigger the picture is drawn (tall hats), and what he says in it */
window.OUTFITS=[
 ['cowboy','Cowboy',80,1.05,'Howdy. The list will not ride itself.'],
 ['ranger','Park ranger',80,1.035,'Stay on the trail. One task, then the next.'],
 ['baseball','Baseball player',120,1,'Keep your eye on the ball.'],
 ['basketball','Basketball player',120,.97,'Free throws first. Then the big shots.'],
 ['jazz','Jazz musician',160,1.035,'Find the rhythm, and the rest follows.'],
 ['firefighter','Firefighter',160,1.07,'The most urgent one first.'],
 ['graduate','Graduate',200,1.06,'Every page you read counts.'],
 ['aviator','Aviator',240,1.01,'Clear skies. Ready for takeoff.'],
 ['astronaut','Astronaut',320,.96,'One small task for you.'],
 ['july-fourth','Fourth of July',400,1.175,'Every full day deserves a firework.']];
