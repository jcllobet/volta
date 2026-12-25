// Factorial. Everything said here is invented; what is true about the company and the advert: work/dossiers/factorial.md
export default {
  company: 'factorial', name: 'Factorial', also: ['FactorialHR'], color: '#ff355e',
  role: { title: 'Head of Sales UK&I', team: 'Sales, United Kingdom and Ireland', url: 'https://careers.factorial.com/job_posting/head-of-sales-uk-i-298802', seen: '2026-12-25' }, room: 'loft',
  people: {
    jordi: { cast: 'fac-jordi', name: 'Jordi Romero', title: 'Co-founder and CEO', voice: { gender: 'm', age: 40, accent: 'neutral European', mood: 'listens first, then quick' } },
    bernat: { cast: 'fac-bernat', name: 'Bernat Farrero', title: 'Co-founder', voice: { gender: 'm', age: 42, accent: 'neutral European', mood: 'playful, restless' } },
    nuria: { cast: 'fac-nuria', name: 'Núria Casals', title: 'Runs sales', invented: true, voice: { gender: 'f', age: 39, accent: 'Catalan', mood: 'loud, generous' } },
  },
  receptionist: { cast: 'student_f', name: 'Berta' },
  posters: ['We own it', 'We learn and teach', 'Nobody loves a spreadsheet'], boardTitle: 'Leeds, 7:05',
  goals: [{ text: 'Sell without giving a discount before they ask', flag: '!discount' }, { text: 'Let Jordi finish a silence', flag: 'silence' }, { text: 'Find out who tames the headless chicken', flag: 'chicken' }],
  hints: [
    { id: 'knows_chicken', where: 'poster', text: 'A drawing in a frame: a chicken without a head runs through an office, with a laptop under its wing. Below it: "Learn to tame it. Do not dream that it has a head."' },
    { id: 'knows_silence', where: 'desk', text: 'Berta at the desk: "When Jordi says nothing, he is thinking. Most people get nervous and talk. Do not talk. He hates it when he loses his thread."' },
    { id: 'knows_floor', where: 'demo', text: 'The demo shows a warehouse: a driver is ill at five in the morning, and the assistant rings the colleagues who are free until one says yes. Nobody there has a desk.' },
    { id: 'knows_syra', where: 'bar', text: 'At the coffee shop across the street: "The new one in sales listened to calls for two weeks before she said a word. Núria cried with joy. She cries easily, but still."' },
  ],
  start: 'hello', pass: { total: 63.5, floor: 35 },
  nodes: {
    hello: { who: 'nuria', say: 'Building C! You have found building C! Half of the candidates sit in building B for ten minutes and are interviewed for something else.', do: 'stand shake laugh', shot: 'wide', options: [
      { text: 'I was in B for five. I have an offer from them, I think.', tone: 'funny', add: { fit: 6, nerve: 2 }, sets: 'laughed', then: 'hello2' },
      { text: 'I came half an hour early and listened in at the coffee shop across the street.', tone: 'bold', secret: 'knows_syra', add: { craft: 7, fit: 5 }, sets: ['homework', 'listens'], then: 'syra' },
      { text: 'Good signs downstairs. I left the bike by the gate, is that all right?', tone: 'honest', add: { fit: 4 }, sets: 'bike', then: 'hello2' },
      { text: 'I never get lost.', tone: 'bluff', add: { fit: -4, nerve: 3 }, then: 'hello2' }] },
    syra: { who: 'nuria', say: 'At the Syra! That is our second meeting room. And our first newspaper. What do they say about me? No, do not tell me. Tell me later.', do: 'laugh', shot: 'close', then: 'hello2' },
    hello2: { who: 'bernat', say: 'We are three, that is unfair, I know. Núria needs somebody by yesterday. I need somebody who breaks things. And Jordi ... Jordi is thinking.', do: 'sit', shot: 'them', then: 'jordi1' },
    jordi1: { who: 'jordi', say: '...', do: 'think', shot: 'close', seconds: 8, late: 'jordi_wait', lateAdd: { nerve: 5, fit: 4 }, options: [
      { text: 'Say nothing. Wait for him.', tone: 'bold', secret: 'knows_silence', add: { nerve: 9, fit: 5 }, sets: ['silence', 'homework'], then: 'jordi2' },
      { text: 'So, I have eleven years of experience in sales, and I am very much looking forward to ...', tone: 'safe', add: { nerve: -5, fit: -2 }, then: 'jordi_lost' },
      { text: 'Take your time. I have all day, and it is cooler in here.', tone: 'funny', add: { fit: 5, nerve: 3 }, sets: 'laughed', then: 'jordi2' }] },
    jordi_wait: { who: 'jordi', say: 'You waited. The whole time. Do you know how rare that is in sales?', do: 'nod', shot: 'close', sets: 'silence', then: 'jordi2' },
    jordi_lost: { who: 'jordi', say: 'I nearly had it. ... It is gone. It was a good question, too. We shall take another one.', do: 'frown', shot: 'close', then: 'jordi2' },
    jordi2: { who: 'jordi', say: 'A person who sells to small companies in England. What does she know about her customer that I, from Barcelona, do not know?', do: 'lean', shot: 'over', seconds: 18, options: [
      { text: 'That he does the wages on Sunday evening at the kitchen table, and that he hates us a little already.', tone: 'bold', add: { craft: 8, nerve: 3 }, then: 'know_ok' },
      { text: 'When he says "interesting", he means no. "Not too bad" means yes.', tone: 'funny', add: { craft: 6, fit: 5 }, sets: 'laughed', then: 'know_int' },
      { text: 'What he paid for the last program that nobody uses. That is where I would begin.', tone: 'honest', add: { craft: 9 }, then: 'know_ok' },
      { text: 'The market, the competitors, the KPIs.', tone: 'safe', add: { craft: -5 }, then: 'know_kpi' }] },
    know_ok: { who: 'jordi', say: 'Yes. He is not looking for software. He is looking for his Sunday.', do: 'nod', shot: 'close', then: 'leeds' },
    know_int: { who: 'nuria', say: 'Interesting! Last week one of them told me "very interesting" four times! ... Oh. Oh no.', do: 'phone', shot: 'close', then: 'leeds' },
    know_kpi: { who: 'bernat', say: 'I fell asleep at the second K, sorry. And I love numbers.', do: 'think', shot: 'close', then: 'leeds' },

    leeds: { who: 'bernat', say: 'Let us play. I am Colin. A bakery near Leeds, a hundred and forty people, thirty vans, one spreadsheet. It is five past seven in the morning. You ring me. I have flour on my hands.', do: 'stand phone', shot: 'wide', options: [
      { text: '"Morning, Colin. Two questions, then you can go back to your dough."', tone: 'bold', add: { nerve: 4, craft: 2 }, sets: 'asks', then: 'a1' },
      { text: '"Colin, I am standing at your back door. I have brought coffee. May I watch for an hour?"', tone: 'honest', add: { fit: 4, craft: 2 }, sets: 'visits', then: 'v1' },
      { text: '"Hello Colin! I would like to show you how our platform can transform your business."', tone: 'safe', add: { fit: -2 }, sets: 'shows', then: 's1' }] },

    a1: { who: 'bernat', say: '"Two. The first one is already gone, you have just asked if you may."', do: 'laugh', shot: 'close', seconds: 14, options: [
      { text: '"Who rings round when a driver is ill at five in the morning?"', tone: 'bold', secret: 'knows_floor', add: { craft: 11, nerve: 3 }, sets: 'homework', then: 'a_driver' },
      { text: '"What went wrong the last time wages were paid?"', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'a_wage' },
      { text: '"What is your budget for this year?"', tone: 'bluff', add: { craft: -7, fit: -3 }, then: 'a_budget' },
      { text: '"What is in the oven?"', tone: 'funny', add: { fit: 6, nerve: 2 }, sets: 'laughed', then: 'a_wage' }] },
    a_driver: { who: 'bernat', say: '"... I do. Every morning. Even the dog does not wake up any more." Out of the role: that hurt. I felt sorry for myself. That is very good.', do: 'nod', shot: 'close', then: 'a2' },
    a_wage: { who: 'bernat', say: '"Sixteen drivers with the wrong overtime. One of them has brought me the slip. In a sandwich." Go on. I have two minutes.', do: 'laugh', shot: 'close', then: 'a2' },
    a_budget: { who: 'bernat', say: '"My budget is that I hang up." Click. ... You would now have to ring again. Good luck with my receptionist, she bites.', do: 'phone', shot: 'close', then: 'a2' },
    a2: { who: 'bernat', say: '"All right. Say I am listening. What does it cost?"', do: 'lean', shot: 'close', seconds: 14, options: [
      { text: '"Less than sixteen wrong wage slips a month. Shall we work it out with your numbers?"', tone: 'bold', add: { craft: 9, nerve: 4 }, then: 'close_ok' },
      { text: '"For you, twenty percent off."', tone: 'safe', add: { craft: -7, nerve: -5 }, sets: 'discount', then: 'disc' },
      { text: '"Honestly? I do not know yet, if you need it at all. Give me two more questions."', tone: 'honest', add: { fit: 6, craft: 6 }, then: 'close_ok' }] },

    v1: { who: 'bernat', say: '"You are mad. Come in. Mind the trolley." So you stand there. The vans are being loaded, everybody shouts, a list hangs on the wall. What do you look at?', do: 'laugh stand', shot: 'wide', seconds: 16, options: [
      { text: 'The list on the wall. Who writes on it, who crosses out, and who photographs it with a telephone.', tone: 'honest', add: { craft: 10 }, then: 'v_list' },
      { text: 'Colin. If he has not sat down by eight, I know what I am selling.', tone: 'bold', add: { craft: 6, fit: 6 }, then: 'v_colin' },
      { text: 'My slides, to see which one fits.', tone: 'safe', add: { craft: -7, fit: -3 }, then: 'v_slides' },
      { text: 'The croissants. One must know the product.', tone: 'funny', add: { fit: 6, nerve: 2 }, sets: 'laughed', then: 'v_colin' }] },
    v_list: { who: 'jordi', say: 'The photograph of the list. Half of Europe runs on photographs of lists. ... Sorry, Bernat. I got excited.', do: 'laugh', shot: 'two', then: 'v2' },
    v_colin: { who: 'bernat', say: '"I sit down in the van." ... True story from somewhere, I am sure of it. Then he fell asleep in the car park of a customer.', do: 'think', shot: 'close', then: 'v2' },
    v_slides: { who: 'nuria', say: 'In a bakery, at seven! There is butter on slide four.', do: 'laugh', shot: 'close', then: 'v2' },
    v2: { who: 'bernat', say: '"You have seen it. So what do I do tomorrow morning? Not in a year. Tomorrow."', do: 'lean', shot: 'close', seconds: 14, options: [
      { text: '"One thing: sick calls and shifts. For the vans only. If it is not better by Friday week, throw me out."', tone: 'bold', add: { craft: 9, nerve: 4 }, then: 'close_ok' },
      { text: '"Everything at once: shifts, wages, holidays, expenses. It hurts once, then it is over."', tone: 'bold', add: { craft: -4, nerve: 3 }, then: 'v_all' },
      { text: '"The first three months are free."', tone: 'safe', add: { craft: -6, nerve: -5 }, sets: 'discount', then: 'disc' }] },
    v_all: { who: 'nuria', say: 'At Christmas, in a bakery, everything at once. I can hear the vans driving into one another from here.', do: 'frown', shot: 'close', then: 'quarter' },

    s1: { who: 'bernat', say: '"Transform. Hm. My last transformation was a mixer. It cost nine thousand pounds, and it stands behind the door." You have ten seconds, then I am kneading again.', do: 'frown', shot: 'close', seconds: 12, options: [
      { text: '"Forget what I said. What is behind the door next to the mixer?"', tone: 'funny', add: { nerve: 8, fit: 5, craft: 2 }, sets: 'laughed', then: 's_door' },
      { text: '"Our platform has more than twenty modules, Colin ..."', tone: 'safe', add: { craft: -7, fit: -4 }, then: 's_mod' },
      { text: '"Fair enough. Why does nobody use it?"', tone: 'honest', add: { craft: 9, fit: 2 }, then: 's_door' }] },
    s_door: { who: 'bernat', say: '"... Because nobody asked the bakers. They have hands like shovels, and the thing has buttons like peas." There. You have him. He is explaining it to himself.', do: 'nod', shot: 'close', then: 's2' },
    s_mod: { who: 'bernat', say: 'Click. He was already gone at "more than". Núria, how long was that?', do: 'phone', shot: 'two', then: 's2' },
    s2: { who: 'nuria', say: 'And that is every day, forty times, times ten people. What would you teach the ten who say "transform" on the telephone?', do: 'lean', shot: 'over', options: [
      { text: 'Listen to their own calls together with me. Not the bad ones: the ones they are proud of.', tone: 'bold', add: { craft: 8, fit: 4 }, then: 's_teach' },
      { text: 'I take the first ten calls myself, and they may laugh at me.', tone: 'honest', add: { fit: 8, nerve: 5 }, then: 's_teach' },
      { text: 'A good script. If everybody sticks to it, it works.', tone: 'safe', add: { craft: -5, fit: -3 }, then: 's_script' }] },
    s_teach: { who: 'nuria', say: 'Ai, I like that. I like that a lot. I am not crying, that is the air conditioning.', do: 'laugh', shot: 'close', then: 'quarter' },
    s_script: { who: 'bernat', say: 'I had one of those. Colin had it, too. He read my part along with me.', do: 'laugh', shot: 'close', then: 'quarter' },

    close_ok: { who: 'bernat', say: '"Go on, then. Thursday. Come round the back." ... I am Bernat again. I would have bought it. I would even have bought the mixer.', do: 'laugh shake', shot: 'two', then: 'quarter' },
    disc: { who: 'jordi', say: 'He had not asked. ... Do you see? He had only asked what it costs. You have answered: not as much as we say.', do: 'think', shot: 'close', then: 'quarter' },

    quarter: { who: 'nuria', say: 'And now the end of the quarter, that is my life. Two weeks left, four open deals, and you can only look after them one by one. First to last!', do: 'stand write', shot: 'board', task: { kind: 'order', ask: 'Where do you go first?', items: ['Large, "nearly signed" for five months, nobody returns the calls', 'Medium, the boss has asked for the contract, legal has two questions', 'Small, wants to sign today, needs ten minutes', 'Medium, great first meeting, still has to convince the finance lady'], right: [2, 1, 3, 0], good: { add: { craft: 9, nerve: 2 }, then: 'q_good' }, ok: { add: { craft: 2 }, then: 'q_ok' }, bad: { add: { craft: -8 }, then: 'q_bad' } } },
    q_good: { who: 'nuria', say: 'Ten minutes, two questions, one lady. And the big one last! Everybody runs to the big one. The big one has been dead since August.', do: 'laugh', shot: 'close', then: 'forecast' },
    q_ok: { who: 'nuria', say: 'Not bad. But the big one! Five months of "nearly"! That is not a deal, that is a pen friend.', do: 'point', shot: 'board', then: 'forecast' },
    q_bad: { who: 'nuria', say: 'With this list we will eat sandwiches in January. The big one has not rung back for five months. Let him go. Cry, and let him go.', do: 'frown', shot: 'close', then: 'forecast' },
    forecast: { who: 'jordi', say: 'Then you have to tell me a number for the quarter. You believe in eighty. Bernat hopes for a hundred and twenty. The board is listening. What do you say?', do: 'lean', shot: 'over', seconds: 14, options: [
      { text: 'Eighty. And three things that would have to happen for a hundred.', tone: 'honest', add: { craft: 8, nerve: 5 }, then: 'num_ok' },
      { text: 'A hundred and twenty. One must aim high.', tone: 'bluff', add: { craft: -7, nerve: 2 }, then: 'num_high' },
      { text: 'Sixty, then everybody is happy in the end.', tone: 'safe', add: { craft: -4, nerve: -6 }, then: 'num_low' }] },
    num_ok: { who: 'jordi', say: 'I can work with that. I can also be angry about it, but then I am angry about something true.', do: 'nod', shot: 'close', then: 'dan' },
    num_high: { who: 'nuria', say: 'And who tells him in three months? I do. It is always me. I have a blouse for it.', do: 'frown', shot: 'close', then: 'dan' },
    num_low: { who: 'bernat', say: 'Then I hire for sixty, and in spring we are missing three people. A low lie also costs money. It is only more polite.', do: 'think', shot: 'close', then: 'dan' },

    dan: { who: 'nuria', say: 'Something difficult. Dan. The best seller in the team, thirty percent above everybody. But he takes the good contacts from the new ones, and two of them want to leave. What do you do on Monday?', do: 'sit lean', shot: 'close', seconds: 16, options: [
      { text: 'Talk to him alone, today and not on Monday. With two examples and one sentence: that stops now.', tone: 'bold', add: { nerve: 7, fit: 5 }, then: 'dan_talk' },
      { text: 'First to the two who want to leave. I want to know what I have not seen.', tone: 'honest', add: { fit: 8, craft: 2 }, then: 'dan_two' },
      { text: 'Wait for the end of the quarter. We need his numbers.', tone: 'safe', add: { nerve: -8, fit: -5, craft: 1 }, then: 'dan_wait' },
      { text: 'Out. Immediately. Nobody is bigger than the team.', tone: 'bold', add: { nerve: 4, fit: -5 }, then: 'dan_out' }] },
    dan_talk: { who: 'jordi', say: 'And if he says: "Then I go to the competition"?', do: 'lean', shot: 'close', seconds: 10, options: [
      { text: 'Then I will hold the door open, and on Tuesday I will ring all his customers myself.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'ask' },
      { text: 'Then we would find a solution for him.', tone: 'safe', add: { nerve: -7 }, then: 'dan_wait' }] },
    dan_two: { who: 'nuria', say: 'They will tell you that they did not want to tell tales. For three weeks already. That is what hurt me most in the whole story, that I had to ask.', do: 'nod', shot: 'close', then: 'ask' },
    dan_wait: { who: 'jordi', say: 'At the end of the quarter you have his numbers and no more team. We have all done that once. Once.', do: 'frown', shot: 'close', then: 'ask' },
    dan_out: { who: 'bernat', say: 'Without a single conversation? Perhaps nobody ever told him. You would be surprised how often nobody ever told him.', do: 'think', shot: 'close', then: 'ask' },

    ask: { who: 'jordi', say: 'You now. And take your time. I can also be silent for a long time, as you know.', do: 'coffee', shot: 'over', options: [
      { text: 'Who tames the headless chicken here? You, or everybody a little?', tone: 'bold', secret: 'knows_chicken', add: { nerve: 6, fit: 9 }, sets: ['chicken', 'homework'], then: 'chick' },
      { text: 'When everything grows so fast: what is badly broken at the moment?', tone: 'bold', add: { nerve: 6, craft: 5 }, sets: 'chicken', then: 'broken' },
      { text: 'What did the best person you ever hired do in the first month?', tone: 'honest', add: { craft: 5, fit: 5 }, then: 'best' },
      { text: 'Is the title "Head" negotiable? I was thinking of "Vice President".', tone: 'bluff', add: { fit: -8, nerve: 2 }, then: 'title' }] },
    chick: { who: 'both', say: 'The chicken!', do: 'laugh', shot: 'two', then: 'chick2' },
    chick2: { who: 'jordi', say: 'Nobody tames it for good. In a good week it runs in the direction in which you wanted to go anyway. We feed it, and we do not tell it about the head.', do: 'laugh', shot: 'close', then: 'money' },
    broken: { who: 'bernat', say: 'Today? Everything that worked with half as many people. It breaks every year, very punctually. We have a drawing about it, with a chicken. Look at it on the way out.', do: 'laugh', shot: 'close', then: 'money' },
    best: { who: 'jordi', say: 'She asked "why" until I was cross. In the third week I noticed that I no longer had an answer. We changed it. She was right, and I was cross for two more days.', do: 'think', shot: 'close', then: 'money' },
    title: { who: 'bernat', say: 'Take "Emperor". It costs the same, and the bakers would like it.', do: 'laugh', shot: 'close', then: 'money' },
    money: { who: 'nuria', say: 'And now I sit on your side of the table for once. You sell: yourself. The advert says fifty to a hundred thousand. What is your number, and do not move your face!', do: 'lean', shot: 'over', task: { kind: 'slider', ask: 'Fixed salary, before tax, a year', min: 40, max: 130, step: 2, start: 60, unit: ' 000 €', best: [78, 96], fair: [66, 100], faces: [{ to: 58, do: 'frown', say: 'Núria shakes her head. She would not hire somebody who sells so cheaply.' }, { to: 76, do: 'think', say: 'Bernat nods, and that is a bad sign.' }, { to: 96, do: 'nod', say: 'Núria pulls a face. She does it on purpose.' }, { to: 104, do: 'think', say: 'Jordi is silent. This time it is not about a thought.' }, { to: 130, do: 'laugh', say: 'Somebody mentions building B.' }], good: { add: { nerve: 8, craft: 3 } }, ok: { add: { nerve: 2 } }, bad: { add: { nerve: -7 } } }, then: 'end' },

    hired: { who: 'nuria', says: [{ needs: 'homework', say: 'Out of my way, I want to shake hands first! You have listened, you have done your homework, and you did not give Colin a present. I am going to cry now, and that is all right.' }], say: 'Out of my way, I want to shake hands first! Jordi, say something. ... No, do not think now. Say something!', do: 'stand shake laugh', shot: 'two', then: 'hired2' },
    hired2: { who: 'jordi', say: 'Yes.', do: 'nod', shot: 'close' },
    trial: { who: 'jordi', say: 'I have thought. ... Yes. But you begin with two weeks of listening. No calls, no numbers. After that I want to hear from you what we do wrong. Everybody says yes to that, and then nobody dares.', do: 'stand shake', shot: 'close', then: 'trial2' },
    trial2: { who: 'bernat', say: 'I will send you Colin\'s number. It is mine. Ring at five past seven.', do: 'laugh phone', shot: 'close' },
    nocraft: { who: 'nuria', say: 'Ai. It is a no, and it annoys me, because I like you. You speak when the customer wants to speak. Listen to calls for a month, any calls, taxi drivers, aunts. Then come. I mean it: come.', do: 'stand shake', shot: 'close' },
    nonerve: { who: 'jordi', say: 'I have thought about it for a long time. No, for today. You see what is right, and then you wait until somebody else says it. Ten people would wait together with you.', do: 'stand shake', shot: 'close' },
  },
  ends: { hired: [{ needs: ['homework', '!discount'], then: 'hired' }, { needs: ['silence', '!discount'], then: 'hired' }, { needs: ['laughed', '!discount'], then: 'hired' }, { then: 'trial' }], failed: [{ low: 'nerve', then: 'nonerve', why: 'They liked you, but you saw the problem and waited for somebody else to say it.' }, { needs: 'discount', then: 'nocraft', why: 'They liked you, but you gave Colin a present before he had asked for one.' }, { then: 'nocraft', why: 'They liked you, but you talked while the customer was trying to tell you what he needs.' }] },
  dream: {
    start: 'x1', goals: [{ text: 'Let both founders talk themselves into it', flag: 'both' }, { text: 'Sell without giving a discount', flag: '!discount' }],
    nodes: {
      x1: { who: 'bernat', say: 'Look who has come! I had bet that you would take the others. Jordi had bet on us. I owe him a dinner. So you have already cost me something.', do: 'laugh shake', shot: 'wide', then: 'x2' },
      x2: { who: 'jordi', say: 'Before we begin. We are looking for somebody whom we do not have to manage. That is what everybody says. When did you last do something nobody had asked you for, and it went wrong?', do: 'lean', shot: 'over', seconds: 16, options: [
        { text: 'I promised a customer a visit in his night shift. I went. It was the wrong week. I helped to load, and he signed in spring.', tone: 'honest', add: { fit: 6, craft: 4 }, then: 'x3' },
        { text: 'Last month. I stopped a campaign everybody loved. I was wrong. I wrote to everybody that I was wrong.', tone: 'bold', add: { nerve: 7, fit: 3 }, then: 'x3' },
        { text: 'My mistakes have mostly turned out well.', tone: 'bluff', add: { fit: -7, nerve: -3 }, then: 'x_well' }] },
      x_well: { who: 'jordi', say: '... I am not silent now because I am thinking.', do: 'frown', shot: 'close', then: 'x3' },
      x3: { who: 'nuria', say: 'Nobody helps you today. I have sharpened Colin. He slept badly, and the mixer is broken again.', do: 'laugh', shot: 'close', then: 'leeds' },
      money: { who: 'bernat', say: 'Last one, from both of us. We want to go into five new countries. Jordi says one after the other. I say all at once, one learns faster. Convince the one who is wrong.', do: 'stand lean', shot: 'two', seconds: 18, options: [
        { text: 'Two at once. One that resembles Leeds, one that does not. After ninety days you both know who was right.', tone: 'bold', add: { craft: 7, nerve: 5 }, sets: 'both', then: 'x4' },
        { text: 'Bernat, what would you have to see in the first country to stop? Jordi, what would you have to see to go faster?', tone: 'honest', add: { fit: 7, craft: 4 }, sets: 'both', then: 'x4' },
        { text: 'You know your company much better than I do.', tone: 'safe', add: { nerve: -10 }, then: 'x5' }] },
      x4: { who: 'both', say: '...', do: 'think', shot: 'two', then: 'x5' },
      x5: { who: 'jordi', say: 'We have been discussing this since September. You have been here for half an hour. ... What would you do if we now went out for a coffee and did not come back?', do: 'think', shot: 'close', seconds: 12, options: [
        { text: 'Ring Colin. Somebody has to sell him something today.', tone: 'funny', add: { nerve: 6, fit: 4 }, then: 'end' },
        { text: 'Sit down with Núria and ask what is on fire.', tone: 'honest', add: { fit: 6, craft: 4 }, then: 'end' },
        { text: 'Wait here until you come back.', tone: 'safe', add: { nerve: -8 }, then: 'end' }] },
      dhired: { who: 'jordi', say: 'I have a question, and you may take your time. Do you want to build this with us?', do: 'lean', shot: 'close', then: 'dhired2' },
      dhired2: { who: 'bernat', say: 'He asked! He has skipped the pause! Up on the roof, all of you, bring glasses. From there you see the chimneys, the sea and building B, which will never know what it has missed.', do: 'laugh stand', shot: 'wide', then: 'dhired3' },
      dhired3: { who: 'jordi', say: 'Listen. ... Nothing. No telephone. That is about four minutes a day, up here, when the sun goes down. Then it runs off again, without a head. Welcome.', do: 'shake', shot: 'close' },
    },
    ends: { hired: [{ then: 'dhired' }], failed: [{ low: 'nerve', then: 'nonerve', why: 'They wanted it to be you, but you waited for them.' }, { then: 'nocraft', why: 'They wanted it to be you, but Colin went back to his dough.' }] },
  },
};
