// Qida. Everything said here is invented; what is true about the company and the advert: work/dossiers/qida.md
export default {
  company: 'qida', name: 'Qida', color: '#00a19a',
  role: { title: 'Home Care Services Coordinator', team: 'Social referents, Barcelona', url: 'https://qida.teamtailor.com/jobs/8813167-coordinador-a-de-servicios-de-atencion-domiciliaria', seen: '2026-12-25' }, room: 'garden',
  people: {
    oriol: { cast: 'qid-oriol', name: 'Oriol Fuertes', title: 'Founder and CEO', voice: { gender: 'm', age: 40, accent: 'neutral European', mood: 'warm, insistent' } },
    rosa: { cast: 'qid-rosa', name: 'Rosa Vidal', title: 'Social referent, trains the coordinators', invented: true, voice: { gender: 'f', age: 58, accent: 'Catalan', mood: 'kind, unsparing' } },
  },
  receptionist: { cast: 'student_m', name: 'Jan' },
  posters: ['More people', 'more years', 'better, at home'], boardTitle: 'Monday, 8:10',
  goals: [{ text: 'Get Rosa to tell you what she looks for first in a house', flag: 'fridge' }, { text: 'Do not promise a family something you cannot keep', flag: '!promise' }, { text: 'Find out why the last coordinator left', flag: 'why_left' }],
  hints: [
    { id: 'knows_good', where: 'poster', text: 'The advert is pinned up in the corridor. The first requirement is not a diploma. It says: "You are a good person." Somebody has underlined it twice.' },
    { id: 'knows_thirteen', where: 'demo', text: 'A drawing by the window: one armchair in the middle and thirteen arrows. Doctor, pharmacy, cleaning, day centre, lunch ... "Up to thirteen organisations. One person."' },
    { id: 'knows_fridge', where: 'bar', text: 'At the bar on the corner, a woman with a lanyard says to another: "Rosa? She greets you, and then she looks in the fridge. The fridge never lies."' },
    { id: 'knows_payroll', where: 'desk', text: 'Jan at the desk: "Never call them riders or freelancers. The carers here have a contract. He will correct you, very politely, for ten minutes."' },
  ],
  start: 'hello', pass: { total: 63.5, floor: 35 },
  nodes: {
    hello: { who: 'rosa', say: 'Come in, come in, reina, rei, whatever you are. Have you eaten? You have the face of somebody who has cycled uphill to Sarrià.', do: 'stand shake', shot: 'wide', options: [
      { text: 'All of Carrer Muntaner. I now respect everybody who lives up here.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: ['bike', 'laughed'], then: 'hello2' },
      { text: 'I would take a glass of water, if I may. Thank you.', tone: 'honest', add: { fit: 5 }, sets: 'water', then: 'hello2' },
      { text: 'I am fine, thank you. Shall we begin?', tone: 'safe', add: { fit: -4 }, sets: 'fine', then: 'fine' }] },
    fine: { who: 'rosa', say: '"I am fine." Do you know how many doors that sentence has closed in my face? You are red as a pepper. Sit. Water.', do: 'point coffee', shot: 'close', then: 'hello2' },
    hello2: { who: 'oriol', say: 'Rosa has now examined you. I do not get a vote before that. Welcome, I am Oriol. I started this, she makes sure that it works.', do: 'sit laugh', shot: 'two', then: 'why' },
    why: { who: 'oriol', say: 'I could ask about your studies. The advert asks for something else first, and it is harder to prove. Why should we believe that it is you?', do: 'lean talk', shot: 'over', seconds: 18, late: 'why_silent', options: [
      { text: '"You are a good person." I would rather you asked the people I have worked with. I brought two numbers.', tone: 'honest', secret: 'knows_good', add: { fit: 11, craft: 3 }, sets: 'homework', then: 'why_num' },
      { text: 'I am patient with people and impatient with paper.', tone: 'bold', add: { fit: 5, nerve: 5 }, then: 'why_paper' },
      { text: 'I once kept a carer from leaving by finding out that the bus did not come.', tone: 'honest', add: { craft: 7, fit: 3 }, then: 'why_bus' },
      { text: 'Because I am a very good person. Everybody says so.', tone: 'bluff', add: { fit: -8 }, then: 'why_good' }] },
    why_silent: { who: 'rosa', say: 'Silence is not a bad answer. Half of my visits begin with one. But then somebody has to open the window.', do: 'nod', shot: 'close', then: 'monday' },
    why_num: { who: 'oriol', say: 'Nobody has ever brought numbers. Rosa, may I ring now? ... No? Later. She says later. I will ring them, though.', do: 'phone laugh', shot: 'two', then: 'monday' },
    why_paper: { who: 'rosa', say: 'Paper is people too, rei. One form not signed in time, and somebody\'s mother has nobody on Thursday.', do: 'frown', shot: 'close', then: 'monday' },
    why_bus: { who: 'rosa', say: 'The bus! Yes! It is always the bus. Everybody comes with theories about motivation, and it is the 60.', do: 'laugh', shot: 'close', then: 'monday' },
    why_good: { who: 'rosa', say: 'Hm. The ones who are do not usually bring witnesses.', do: 'think', shot: 'close', then: 'monday' },

    monday: { who: 'rosa', say: 'Imagine Monday, ten past eight. You have been here for three weeks. The telephone has rung four times and the coffee is still hot. In which order?', do: 'stand point', shot: 'board', task: { kind: 'order', ask: 'Four calls. The most urgent one first', items: ['A daughter wants another carer: "She folds the towels wrongly"', 'A carer is outside a door and nobody opens. It is always open by eight', 'A carer is ill, and Mr Puig needs somebody at ten', 'The office needs your holiday plan by noon'], right: [1, 2, 0, 3], good: { add: { craft: 9, nerve: 2 }, then: 'mon_good' }, ok: { add: { craft: 2 }, then: 'mon_ok' }, bad: { add: { craft: -10 }, then: 'mon_bad' } } },
    mon_good: { who: 'rosa', say: 'The door. Always the door. The towels can wait, but you do ring back, today. It is never about the towels.', do: 'nod', shot: 'close', then: 'houses' },
    mon_ok: { who: 'rosa', say: 'Nearly. The door before anything. A door that is always open and today is not: you get up with the telephone at your ear.', do: 'point', shot: 'board', then: 'houses' },
    mon_bad: { who: 'rosa', say: 'No. Somebody may be lying behind that door. I am not cross. I only want you to see that door tonight when you go to sleep.', do: 'frown lean', shot: 'close', then: 'houses' },
    houses: { who: 'oriol', say: 'Good. Now we play. Rosa does this with everybody and she should be in the theatre. There are three visits today. Which one do you take?', do: 'laugh', shot: 'two', options: [
      { text: 'The gentleman who says that he needs nobody.', tone: 'bold', add: { nerve: 4 }, sets: 'puig', then: 'p1' },
      { text: 'The brother and the sister who do not agree.', tone: 'honest', add: { fit: 2 }, sets: 'fam', then: 'f1' },
      { text: 'The carer who wants to give up.', tone: 'honest', add: { fit: 3 }, sets: 'carer', then: 'c1' }] },

    p1: { who: 'rosa', say: 'I am Mr Puig. Eighty-six. Three floors, no lift, and my son sent you. ... I buy nothing. Good day.', do: 'stand frown', shot: 'close', seconds: 14, late: 'p_door', options: [
      { text: 'I sell nothing. Your son worries, and I have climbed three floors. May I sit for one minute?', tone: 'honest', add: { fit: 7, craft: 3 }, then: 'p2' },
      { text: 'Mr Puig, you need help, and it is better if you accept that.', tone: 'bold', add: { fit: -7, nerve: 3 }, then: 'p_door' },
      { text: 'What smells so good? Is that sofregit?', tone: 'funny', add: { fit: 6, craft: 3 }, sets: 'laughed', then: 'p2' },
      { text: 'It is free of charge! No, well, not free, but the first visit is.', tone: 'bluff', add: { craft: -5, fit: -3 }, then: 'p_door' }] },
    p_door: { who: 'rosa', say: 'And the door is closed. ... Out of the role: nobody in this city has ever been convinced on a landing. Ring again. Two minutes later. With less voice.', do: 'point', shot: 'two', then: 'p2' },
    p2: { who: 'rosa', say: 'One minute, then. I manage very well. I have eaten today. I went to the market. I sleep like a stone.', do: 'sit', shot: 'close', options: [
      { text: 'Would you make me a coffee? I will get the milk out of the fridge.', tone: 'bold', secret: 'knows_fridge', add: { craft: 11, fit: 4 }, sets: ['fridge', 'homework'], then: 'p_fridge' },
      { text: 'What did you buy at the market?', tone: 'honest', add: { craft: 7, fit: 2 }, then: 'p_market' },
      { text: 'I have a form with sixty-two questions. We begin with number one.', tone: 'safe', add: { craft: 1, fit: -6 }, then: 'p_form' },
      { text: 'What did you do before, Mr Puig? As a job?', tone: 'honest', add: { fit: 6, craft: 2 }, then: 'p_job' }] },
    p_fridge: { who: 'rosa', say: 'Mare meva. Half a lemon and a yoghurt from October. ... Who told you about the fridge? That is mine! That is the first thing I look at!', do: 'laugh stand', shot: 'two', then: 'p3' },
    p_market: { who: 'rosa', say: '"Things." You see? He went to the market on Thursday. Today he looked at it from the window. Next time, look in the fridge. I always look in the fridge first.', do: 'think', shot: 'close', sets: 'fridge', then: 'p3' },
    p_form: { who: 'rosa', say: 'At question nine Mr Puig falls asleep, and at question twelve so do I. The form is right. The moment is wrong.', do: 'frown', shot: 'close', then: 'p3' },
    p_job: { who: 'rosa', say: 'Tram driver. The blue one, up to Tibidabo. Thirty-one years ... You see, now he talks. Now he may even let you see the kitchen.', do: 'nod', shot: 'close', then: 'p3' },
    p3: { who: 'oriol', say: 'He could stay in his house for years with two hours a day and somebody he likes. Or he falls in March, and then it is a hospital. What do you propose to him?', do: 'lean', shot: 'them', options: [
      { text: 'Start small: Tuesday and Friday, lunch together, with one person who likes trams.', tone: 'honest', add: { craft: 8, fit: 4 }, then: 'thirteen' },
      { text: 'All day, from Monday. Better too much than too little.', tone: 'bold', add: { craft: -5, nerve: 2 }, then: 'p_toomuch' },
      { text: 'I promise the son that his father will not fall.', tone: 'bluff', add: { craft: -8, fit: -2 }, sets: 'promise', then: 'promise' }] },
    p_toomuch: { who: 'rosa', say: 'By Wednesday Mr Puig has thrown her out, together with her shoes. You begin with lunch. Trust comes with the soup.', do: 'laugh', shot: 'close', then: 'thirteen' },

    f1: { who: 'rosa', say: 'I am the sister. "Mother stays at home, over my dead body." Oriol, you are the brother.', do: 'stand', shot: 'two', then: 'f2' },
    f2: { who: 'oriol', say: '"With what money? You come on Sundays with a cake. I come at three in the morning." ... And both look at you, and you have known them for nine minutes.', do: 'frown lean', shot: 'them', seconds: 16, late: 'f_shout', options: [
      { text: 'Could somebody tell me what your mother wants? She is in the next room, isn\'t she?', tone: 'honest', add: { fit: 9, craft: 4 }, then: 'f_mother' },
      { text: 'You are both tired. Tell me about the nights first.', tone: 'honest', add: { fit: 6, craft: 3 }, then: 'f_night' },
      { text: 'Statistically the brother is right.', tone: 'bold', add: { fit: -8, nerve: 3 }, then: 'f_shout' },
      { text: 'Perhaps I should come back when you have decided.', tone: 'safe', add: { nerve: -8 }, then: 'f_shout' }] },
    f_mother: { who: 'rosa', say: '... Nobody had asked her. In this story, she wants the window with the plane tree, and to be left in peace on Sundays.', do: 'sit think', shot: 'close', then: 'f3' },
    f_night: { who: 'oriol', say: 'Yes. He breathes out. You could hear it, no? As long as nobody has seen his nights, he hears nothing about her Sundays.', do: 'nod', shot: 'them', then: 'f3' },
    f_shout: { who: 'rosa', say: 'And now they shout, and the mother turns up the television. If there is shouting in a house, look for the one who is quiet.', do: 'point', shot: 'two', then: 'f3' },
    f3: { who: 'oriol', say: 'The money is real, though. They can pay for less than they need. What do you put on the table?', do: 'write', shot: 'board', task: { kind: 'pick', ask: 'Choose the two things you do this week', count: 2, items: ['Check with them what public support they can ask for', 'Tell them to sell the flat', 'Put the hours where it hurts: the nights and the bath', 'Give them your private number for everything', 'Offer the full package and see what happens'], right: [0, 2], good: { add: { craft: 9 }, then: 'f_good' }, ok: { add: { craft: 2 }, then: 'thirteen' }, bad: { add: { craft: -8 }, sets: 'promise', then: 'promise' } } },
    f_good: { who: 'oriol', say: 'The nights and the bath. That is it. I want this to be something a normal family can pay, or I have built nothing.', do: 'lean', shot: 'close', then: 'thirteen' },

    c1: { who: 'rosa', say: 'I am Marisol. The best carer you have. It is six in the evening. "I leave you the keys, I cannot any more. Tell them I am sorry."', do: 'stand', shot: 'close', seconds: 14, late: 'c_silent', options: [
      { text: 'Keep the keys until we have had a coffee. What happened today?', tone: 'honest', add: { fit: 8, craft: 3 }, then: 'c2' },
      { text: 'What would it take for you to stay? Money, hours, another house?', tone: 'bold', add: { craft: 5, nerve: 4 }, then: 'c2' },
      { text: 'Freelancers come and go, I understand.', tone: 'safe', add: { fit: -9, craft: -4 }, then: 'c_free' },
      { text: 'You cannot do this to the family on a Monday.', tone: 'bold', add: { fit: -6, nerve: 3 }, then: 'c_guilt' }] },
    c_silent: { who: 'rosa', say: 'The keys are on the table. They are loud, those keys, aren\'t they?', do: 'think', shot: 'close', then: 'c2' },
    c_free: { who: 'oriol', say: 'Stop. Out of the play. Nobody here is a freelancer. They have a contract, sick pay, holidays. That is not a detail, that is the company.', do: 'frown lean', shot: 'close', then: 'c2' },
    c_guilt: { who: 'rosa', say: 'She knows it is Monday. She has carried a grown man out of a bath this Monday. Try once more.', do: 'frown', shot: 'close', then: 'c2' },
    c2: { who: 'rosa', say: '"He shouts at me. It is the illness, I know. But nobody asks how I am. They ask if he has eaten."', do: 'sit', shot: 'close', options: [
      { text: 'I should have rung you, and I did not. That one is mine.', tone: 'honest', add: { fit: 8, nerve: 5 }, then: 'c3' },
      { text: 'On Thursday I come with you, and somebody shows us both how to handle the shouting.', tone: 'bold', add: { craft: 9, fit: 3 }, then: 'c3' },
      { text: 'We have a training video about that.', tone: 'safe', add: { fit: -6 }, then: 'c_video' },
      { text: 'I promise you it will not happen again.', tone: 'bluff', add: { craft: -6 }, sets: 'promise', then: 'promise' }] },
    c_video: { who: 'rosa', say: 'The video is good. I am in it. But you do not send a video to somebody who is crying.', do: 'frown', shot: 'close', then: 'c3' },
    c3: { who: 'rosa', say: '... Marisol takes the keys back. Until Friday. That is how it goes in this job: you win a Friday, and then the next one.', do: 'nod coffee', shot: 'close', then: 'thirteen' },
    promise: { who: 'oriol', say: 'Careful. That is the one thing we do not do. People have been promised so much. We say what we will do on Tuesday, and on Tuesday we do it.', do: 'frown lean', shot: 'close', then: 'thirteen' },

    thirteen: { who: 'oriol', say: 'Now you see why I cannot sleep. For each person like that, who else is on the case? Doctor, pharmacy, lunch, social services. How many, do you think?', do: 'stand point', shot: 'board', seconds: 14, options: [
      { text: 'Up to thirteen. And the armchair in the middle does not know who is coming today.', tone: 'bold', secret: 'knows_thirteen', add: { craft: 9, fit: 3 }, sets: 'homework', then: 'thir_yes' },
      { text: 'Too many. I would draw them all on one sheet and hang it on the fridge.', tone: 'honest', add: { craft: 5, fit: 4 }, then: 'thir_fridge' },
      { text: 'Two or three?', tone: 'safe', add: { craft: -4 }, then: 'thir_no' },
      { text: 'Enough for a football team, and nobody is in goal.', tone: 'funny', add: { fit: 5, craft: 2 }, sets: 'laughed', then: 'thir_yes' }] },
    thir_yes: { who: 'oriol', say: 'Exactly! Up to thirteen! And everybody does his part well, and nobody sees the whole. That is what we are building, one plan that all of them can read.', do: 'laugh talk', shot: 'them', then: 'app' },
    thir_fridge: { who: 'rosa', say: 'On the fridge! Oriol, you pay clever people to write software, and here comes somebody with a magnet.', do: 'laugh', shot: 'two', then: 'app' },
    thir_no: { who: 'oriol', say: 'I wish. It can be thirteen. Each one with a form, a telephone and a lunch break of its own.', do: 'think', shot: 'them', then: 'app' },

    app: { who: 'oriol', say: 'And here Rosa and I argue. The machine can ring everybody each morning and hear if a voice is different. Two thousand calls before nine. I think it is wonderful.', do: 'talk', shot: 'them', then: 'app2' },
    app2: { who: 'rosa', say: 'And I say: when my aunt is ill, I do not want a machine to ring. You there, with the water. Who is right?', do: 'lean', shot: 'two', seconds: 15, late: 'app_both', options: [
      { text: 'The machine rings two thousand, so that you have time to visit the one whose voice was different.', tone: 'honest', add: { craft: 6, fit: 5, nerve: 2 }, then: 'app_good' },
      { text: 'Rosa. If nobody comes, it is not care, it is a list.', tone: 'bold', add: { nerve: 7, fit: 1 }, then: 'app_rosa' },
      { text: 'Oriol. Rosa cannot make two thousand calls, not even Rosa.', tone: 'bold', add: { nerve: 6, craft: 3 }, then: 'app_oriol' },
      { text: 'There is a lot of truth on both sides.', tone: 'safe', add: { nerve: -9 }, then: 'app_both' }] },
    app_good: { who: 'rosa', say: 'Hm. He has been trying to tell me that for a year. He uses more words.', do: 'think nod', shot: 'two', then: 'ask' },
    app_rosa: { who: 'oriol', say: 'I lose this every week. But tell me: the other one thousand nine hundred and ninety-nine, who rings them?', do: 'lean', shot: 'them', options: [
      { text: 'Then the machine may ring. But a person must listen to what it heard.', tone: 'honest', add: { craft: 5, nerve: 3 }, then: 'ask' },
      { text: 'We simply hire more Rosas.', tone: 'funny', add: { fit: 3, craft: -4 }, sets: 'laughed', then: 'app_more' }] },
    app_more: { who: 'rosa', say: 'There are no more. They broke the mould and then they broke the budget.', do: 'laugh', shot: 'close', then: 'ask' },
    app_oriol: { who: 'rosa', say: 'Not even Rosa. Did you hear that? ... It is true. I got to forty once, and lost my voice for a week.', do: 'laugh', shot: 'close', then: 'ask' },
    app_both: { who: 'rosa', say: 'In a kitchen where two people are quarrelling, "both sides" gets you a plate at your head.', do: 'frown', shot: 'close', then: 'ask' },

    ask: { who: 'oriol', say: 'I have talked too much, I always do. Now you. Ask what you want to know, also if it is uncomfortable.', do: 'coffee', shot: 'over', options: [
      { text: 'The last person who had this job: why did they leave?', tone: 'bold', add: { nerve: 6, fit: 2 }, sets: 'why_left', then: 'left' },
      { text: 'Rosa, what do you look at first when you come into a house?', tone: 'honest', needs: '!fridge', add: { fit: 7, craft: 2 }, sets: 'fridge', then: 'ask_fridge' },
      { text: 'You earn money with this. Does that ever hurt?', tone: 'bold', add: { nerve: 8 }, then: 'ask_money' },
      { text: 'How many days a week can one work from home?', tone: 'safe', add: { fit: -5 }, then: 'ask_home' }] },
    left: { who: 'rosa', say: 'She studied nursing at night, passed, and now she corrects my dressings. I trained her too well. I expect the same from you, in about four years.', do: 'laugh', shot: 'close', then: 'last' },
    ask_fridge: { who: 'rosa', say: 'The fridge, rei. People tell you that they are eating. The fridge tells you when they stopped.', do: 'lean', shot: 'close', then: 'last' },
    ask_money: { who: 'oriol', say: 'It would hurt more without. If it does not earn, it closes, and then two thousand carers have a nice memory. I want both. One without the other is no good to me.', do: 'lean', shot: 'close', then: 'last' },
    ask_home: { who: 'rosa', say: 'From home, plenty! From Mr Puig\'s home, from Marisol\'s home ...', do: 'laugh', shot: 'close', then: 'last' },
    last: { who: 'rosa', says: [{ needs: 'promise', say: 'One more. Before, you made a promise you could not keep. The son rings: his father has fallen. What do you say to him?' }], say: 'One more, and then you eat something. The son rings: in spite of everything, his father has fallen. What do you say to him?', do: 'lean', shot: 'close', seconds: 14, options: [
      { text: 'I am on my way. And tonight we go through together what we did not see.', tone: 'honest', add: { fit: 6, craft: 5, nerve: 3 }, then: 'last_yes' },
      { text: 'That we did everything according to the plan.', tone: 'safe', add: { fit: -6, nerve: -4 }, then: 'last_no' },
      { text: 'Nothing at first. I let him shout. Then I ask which hospital.', tone: 'bold', add: { fit: 5, nerve: 6 }, then: 'last_yes' }] },
    last_yes: { who: 'rosa', say: 'Yes. ... Yes. Excuse me, it is the pollen. In December, yes.', do: 'think', shot: 'close', then: 'end' },
    last_no: { who: 'rosa', say: 'The plan does not have a father in hospital. He does.', do: 'frown', shot: 'close', then: 'end' },

    hired: { who: 'rosa', say: 'Enough. I am taking this one. Oriol, write something on paper so that it is legal.', do: 'stand laugh', shot: 'two', then: 'hired2' },
    hired2: { who: 'oriol', say: 'You heard my boss. Monday, at eight. And you have still not eaten: Jan, is there any truita left?', do: 'shake laugh', shot: 'them' },
    maybe: { who: 'oriol', say: 'We would like to try. Rosa goes with you for the first four weeks, in every house. She says you still talk before you look, but that you look.', do: 'stand shake', shot: 'them', then: 'maybe2' },
    maybe2: { who: 'rosa', say: 'Flat shoes. And eat before you come, because everybody will offer you biscuits, and you will say yes to all of them.', do: 'laugh', shot: 'close' },
    noheart: { who: 'rosa', say: 'Not today, rei. You are clever. But in every house you spoke first to the problem, and only then to the person. Go and sit with somebody old for an afternoon. Ask for nothing. Then come back.', do: 'stand', shot: 'close' },
    noplan: { who: 'oriol', say: 'I would let you visit anybody I love. But on Monday at ten past eight there are four telephones, and today you would have lost one of them. Learn that part, and ring me.', do: 'stand shake', shot: 'them' },
  },
  ends: { hired: [{ needs: 'homework', then: 'hired' }, { needs: ['!promise', { fit: 68 }], then: 'hired' }, { then: 'maybe' }], failed: [{ low: 'fit', then: 'noheart', why: 'They saw that you are clever, but you greeted the problem before you greeted the person.' }, { low: 'craft', then: 'noplan', why: 'They would let you into any house, but not yet near four telephones on a Monday.' }, { then: 'noheart', why: 'They liked you, but as soon as two people quarrelled, you went quiet.' }] },
  dream: {
    start: 'd1', goals: [{ text: 'Get Rosa to give you her keys', flag: 'keys' }, { text: 'Do not promise a family something you cannot keep', flag: '!promise' }],
    nodes: {
      d1: { who: 'oriol', say: 'I know who you are. You have been in half the offices of this city, and now you are in mine. I am glad, and I am also a bit suspicious.', do: 'stand shake', shot: 'wide', seconds: 14, options: [
        { text: 'The others make things quicker. You make them last longer. I wanted to see that.', tone: 'honest', add: { fit: 6, craft: 2 }, then: 'd2' },
        { text: 'You should be. I will ask you more than you ask me.', tone: 'bold', add: { nerve: 7 }, then: 'd2' },
        { text: 'I have always dreamed of helping people.', tone: 'safe', add: { fit: -7 }, then: 'd_dream' }] },
      d_dream: { who: 'rosa', say: 'People do not want to be helped, rei. They want their tights put on without a speech.', do: 'laugh', shot: 'close', then: 'd2' },
      d2: { who: 'rosa', say: 'Then no water and no pity. It is Monday, ten past eight, and I am not here today. I am in Vic. There is only you.', do: 'point', shot: 'board', then: 'monday' },
      last: { who: 'oriol', say: 'Last thing. We grow, we go to cities where nobody knows Rosa. What gets lost first, and what do you do so that it is not lost?', do: 'lean', shot: 'close', seconds: 16, options: [
        { text: 'The fridge gets lost. So the first week nobody gets a computer. Only a pair of shoes, and somebody like Rosa.', tone: 'honest', add: { craft: 7, fit: 5 }, then: 'd3' },
        { text: 'The patience. We measure how fast we are. We should also measure how long people stay with the same carer.', tone: 'bold', add: { craft: 8, nerve: 3 }, then: 'd3' },
        { text: 'Nothing, if the processes are clear.', tone: 'safe', add: { fit: -8, craft: -2 }, then: 'd3' }] },
      d3: { who: 'rosa', say: 'And me? One day I will not climb those stairs any more. Who does it then? You need not be polite.', do: 'think', shot: 'close', seconds: 14, options: [
        { text: 'Nobody does it like you. So you teach ten of us, beginning tomorrow, while you can still tell us off.', tone: 'bold', add: { fit: 7, nerve: 6 }, sets: 'keys', then: 'end' },
        { text: 'You will be here for ever, Rosa!', tone: 'bluff', add: { fit: -5, nerve: -6 }, sets: 'promise', then: 'end' },
        { text: 'I do. Badly at first. You will get complaints.', tone: 'honest', add: { fit: 6, nerve: 5 }, sets: 'keys', then: 'end' }] },
      dhired: { who: 'rosa', say: 'Hold out your hand. No, the open one. ... These are for the office in Carrer d\'Anglí. I have had them since the first day. They stick a little.', do: 'stand', shot: 'close', then: 'dhired2' },
      dhired2: { who: 'oriol', say: 'She has never given those to anybody. She has not even given them to me. I ring the bell. ... Come up on the roof. You can see the whole city, and there is a light in every kitchen.', do: 'laugh', shot: 'wide', then: 'dhired3' },
      dhired3: { who: 'rosa', say: 'Look at them. And you will know what is in the fridges.', do: 'nod', shot: 'close' },
    },
    ends: { hired: [{ then: 'dhired' }], failed: [{ low: 'craft', then: 'noplan', why: 'They wanted it to be you, but the telephones were faster.' }, { then: 'noheart', why: 'They wanted it to be you, but Rosa kept her keys in her pocket.' }] },
  },
};
