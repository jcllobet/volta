// Perk. Everything said here is invented, also the storm; what is true about the company and the advert: work/dossiers/perk.md
export default {
  company: 'perk', name: 'Perk', also: ['TravelPerk'], color: '#12b886',
  role: { title: 'Senior Software Engineer', team: 'Travel, Barcelona', url: 'https://jobs.ashbyhq.com/Perk/0886cec5-7c09-40b3-8e61-455a9a7ea789', seen: '2026-12-25' }, room: 'glass',
  people: {
    avi: { cast: 'perk-avi', name: 'Avi Meir', title: 'Co-founder and CEO', voice: { gender: 'm', age: 44, accent: 'neutral', mood: 'easy, big smile, hard questions' } },
    tomas: { cast: 'perk-tom', name: 'Tomás Reyes', title: 'Engineering manager', invented: true, voice: { gender: 'm', age: 41, accent: 'light Spanish', mood: 'gentle, thorough' } },
  },
  receptionist: { cast: 'office_woman', name: 'Laia' },
  posters: ['Be an owner', 'Seven stars, not five', 'Real work, please'], boardTitle: 'El Prat: closed',
  goals: [{ text: 'Get Maria home for the first day of school', flag: 'maria' }, { text: 'Never say "it works on my machine"', flag: '!machine' }, { text: 'Find out what a seventh star is', flag: 'seven' }],
  hints: [
    { id: 'knows_star', where: 'poster', text: 'Small print under the poster: "Five stars: you get what you booked. Seven: somebody has thought of you before you noticed."' },
    { id: 'knows_storm', where: 'demo', text: 'The map on the screen is an exercise: fog over El Prat, 212 travellers, all lines red. In the corner: "Maria, Hamburg. Has to be home by 9:00."' },
    { id: 'knows_simple', where: 'desk', text: 'Laia at the desk: "Tomás loves what people take out. He once gave a cake for minus nine hundred lines."' },
    { id: 'knows_neighbours', where: 'bar', text: 'At the bar in Carrer dels Almogàvers: "The ones with the languages next door and the ones with the journeys here. At lunch you hear forty accents, and all of them want truita."' },
  ],
  start: 'hello', pass: { total: 65, floor: 35 },
  nodes: {
    hello: { who: 'tomas', say: 'You came by bike! Me too. Helmet on the hook. Which way did you come, along Almogàvers or through the superilla? There is a right answer, but it is not part of the interview.', do: 'stand shake', shot: 'wide', options: [
      { text: 'Through the superilla. Slower, but I arrived with all my limbs.', tone: 'honest', add: { fit: 5 }, then: 'hello2' },
      { text: 'Almogàvers. I now know two lorry drivers by their first names.', tone: 'funny', add: { fit: 6, nerve: 2 }, sets: 'laughed', then: 'hello2' },
      { text: 'First I rang at the language school next door. Everybody does that, they said.', tone: 'funny', secret: 'knows_neighbours', add: { fit: 9 }, sets: ['homework', 'laughed'], then: 'next' },
      { text: 'I have no idea, the telephone decides that.', tone: 'safe', add: { fit: -2 }, then: 'hello2' }] },
    next: { who: 'tomas', say: 'Everybody! Every day! We have thought about a small door. We would call it "arrivals".', do: 'laugh', shot: 'close', then: 'hello2' },
    hello2: { who: 'avi', say: 'Hi, I am Avi. I will be the annoying one. Tell me about the worst business trip of your life. Not the funny one. The one where you wanted to cry in a corridor.', do: 'sit lean', shot: 'over', seconds: 18, options: [
      { text: 'Frankfurt, midnight, cancelled. I had a booking number, and nobody whose name I knew.', tone: 'honest', add: { fit: 7, craft: 2 }, then: 'trip_ok' },
      { text: 'The trip was fine. The expenses took longer than the flight.', tone: 'bold', add: { fit: 4, craft: 6 }, then: 'trip_exp' },
      { text: 'I have never had a problem while travelling.', tone: 'bluff', add: { fit: -7 }, then: 'trip_none' },
      { text: 'Eight hours of train, for a meeting that was called "quick chat".', tone: 'funny', add: { fit: 6, nerve: 2 }, sets: 'laughed', then: 'trip_ok' }] },
    trip_ok: { who: 'avi', say: 'That corridor. I know the carpet. We build for that person in that corridor. Everything else is a database.', do: 'nod', shot: 'close', then: 'storm' },
    trip_exp: { who: 'avi', say: 'Yes! Seven hours a week people do work that is not their work! With a photograph of a receipt! For a sandwich!', do: 'laugh', shot: 'close', then: 'storm' },
    trip_none: { who: 'tomas', say: 'Then you should be the one to travel. We will all stay here and look at you.', do: 'think', shot: 'close', then: 'storm' },

    storm: { who: 'tomas', say: 'Then an exercise, it is invented, but everybody here knows the smell. Six in the evening. Fog. El Prat closes. Two hundred and twelve of our travellers are stuck. You are on duty. What do you do first?', do: 'stand point', shot: 'screen', task: { kind: 'order', ask: 'First thing first', items: ['Write the report about what went wrong', 'Find out who has to be somewhere tonight, and who only wants to', 'Check that our own system stands up to it', 'Tell all 212 what we know, and when they will hear from us again'], right: [2, 3, 1, 0], good: { add: { craft: 9, nerve: 2 }, then: 'st_good' }, ok: { add: { craft: 2 }, then: 'st_ok' }, bad: { add: { craft: -8 }, then: 'st_bad' } } },
    st_good: { who: 'tomas', say: 'First our own legs, then a sentence for everybody, then the hard cases. People can bear fog. What they cannot bear is silence.', do: 'nod', shot: 'close', then: 'choose' },
    st_ok: { who: 'tomas', say: 'Close. I would speak to everybody earlier. "We do not know yet, we will write at half past six" is a wonderful message.', do: 'nod', shot: 'close', then: 'choose' },
    st_bad: { who: 'avi', say: 'And in the meantime two hundred and twelve people ring up the same number. I can hear the music on hold. I hate that music.', do: 'frown', shot: 'close', then: 'choose' },
    choose: { who: 'avi', say: 'There are three fires in that fog. We go with you to one of them, and we get in the way. Which one?', do: 'lean', shot: 'two', options: [
      { text: 'Maria. One person, one night, Hamburg.', tone: 'honest', add: { fit: 4 }, sets: 'one', then: 'm1' },
      { text: 'The machine that books everything again, and is now booking twice.', tone: 'bold', add: { craft: 3 }, sets: 'twice', then: 'd1' },
      { text: 'The team. Four people, one screen, everybody is shouting.', tone: 'bold', add: { nerve: 3 }, sets: 'team', then: 't1' }] },

    m1: { who: 'avi', say: 'I am Maria. I am sitting on my suitcase. Tomorrow at nine is the first day of school, I promised. The app says: "Your flight has been cancelled." Full stop. What should it say?', do: 'sit phone', shot: 'close', seconds: 18, options: [
      { text: '"The night train leaves at 20:41. We are holding a seat for you for ten minutes. Do you want it?"', tone: 'bold', add: { craft: 11, fit: 4 }, sets: 'maria', then: 'm_train' },
      { text: '"We have seen it. You have to be home by nine. We are looking for a way, and we will write at 18:20."', tone: 'honest', secret: 'knows_storm', add: { fit: 11, craft: 5 }, sets: ['homework', 'maria'], then: 'm_know' },
      { text: '"We apologise for any inconvenience."', tone: 'safe', add: { fit: -9 }, then: 'm_sorry' },
      { text: '"Here are forty-seven alternatives."', tone: 'bluff', add: { craft: -5 }, then: 'm_47' }] },
    m_train: { who: 'avi', say: '"Yes!" With one finger. She has not even stood up yet. ... I have sat on that suitcase. I would have hugged that telephone.', do: 'laugh', shot: 'close', then: 'm2' },
    m_know: { who: 'avi', say: 'How does it know about nine o\'clock? Because she wrote it into the booking, in March. Nobody ever reads that field! You have read it!', do: 'laugh', shot: 'close', then: 'm2' },
    m_sorry: { who: 'avi', say: 'This sentence was not written by a person. It was found in a cave. I do not want to see it in this house.', do: 'frown', shot: 'close', then: 'm2' },
    m_47: { who: 'avi', say: 'She is on her suitcase, and you give her homework. Three. No, two. No: one, and a button for "something else".', do: 'think', shot: 'close', then: 'm2' },
    m2: { who: 'tomas', say: 'The seat on the night train costs a hundred and ten euros more than her company allows. Nobody can approve it, her boss is asleep. What does the system do?', do: 'think', shot: 'over', seconds: 15, options: [
      { text: 'It books. In a storm the rule is: home first. And the boss gets one line in the morning, with the reason.', tone: 'bold', add: { craft: 7, nerve: 6 }, sets: 'maria', then: 'm_home' },
      { text: 'It asks the boss, and holds the seat for ten minutes.', tone: 'safe', add: { craft: -2, nerve: -4 }, then: 'm_boss' },
      { text: 'The company decides that beforehand, on a quiet day: how much more may it be in an emergency?', tone: 'honest', add: { craft: 10, fit: 2 }, sets: 'maria', then: 'm_home' }] },
    m_home: { who: 'tomas', say: 'Do you know what the finance people say when you ask them on a quiet day? "Of course she should get home." Nobody has ever asked them on a quiet day.', do: 'nod', shot: 'close', then: 'paper' },
    m_boss: { who: 'avi', say: 'He sleeps, the train leaves, and Maria sees the school on a video. The rule was kept, though. Great rule.', do: 'frown', shot: 'close', then: 'paper' },

    d1: { who: 'tomas', say: 'If the supplier does not answer, our code tries again. Sensible. But since six o\'clock some people have two hotel rooms. Look at it. Where does the second one come from?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Find the line that causes the second booking', lines: ['async function rebook(trip) {', '  for (let attempt = 1; attempt <= 3; attempt++) {', '    const key = crypto.randomUUID();', '    try {', '      return await supplier.book(trip.hotel, { key });', '    } catch (e) {', '      if (!isTimeout(e)) throw e;', '    }', '  }', '  throw new Error("no answer from supplier");', '}'], right: 2, near: [4, 6, 1], good: { add: { craft: 13, nerve: 2 }, then: 'd_good' }, ok: { add: { craft: 2 }, then: 'd_near' }, bad: { add: { craft: -8 }, then: 'd_bad' } } },
    d_good: { who: 'tomas', say: 'The key is new each time! So for the supplier it is a new guest each time. One line up, out of the loop, and there is peace. You did not even take a breath.', do: 'laugh', shot: 'close', then: 'd2' },
    d_near: { who: 'tomas', say: 'You are standing in the right room. Look at the key: it is made afresh at each attempt. No answer does not mean no booking.', do: 'point', shot: 'screen', then: 'd2' },
    d_bad: { who: 'tomas', say: 'It is the key. A new one in every attempt. The first booking had arrived, only the answer got lost. As with letters to the city council.', do: 'point', shot: 'screen', then: 'd2' },
    d2: { who: 'avi', say: 'Found, wonderful. But sixty-three people have two rooms now, and somebody has to pay for them. It is half past seven. What happens to the sixty-three?', do: 'lean', shot: 'close', seconds: 15, options: [
      { text: 'We cancel the second rooms, we pay what is left over, and nobody has to write to us about it.', tone: 'bold', add: { fit: 8, nerve: 4 }, then: 'd_pay' },
      { text: 'They will notice it and get in touch.', tone: 'bluff', add: { fit: -10 }, then: 'd_notice' },
      { text: 'First stop it, then count, then act. I would not touch sixty-three bookings by hand in the fog.', tone: 'honest', add: { craft: 8, fit: 3 }, then: 'd_pay' }] },
    d_pay: { who: 'avi', say: 'And tomorrow they get a message: "You had two rooms, now you have one, it is all settled." They did not know that they had a problem. That is my favourite kind of message.', do: 'laugh', shot: 'close', then: 'paper' },
    d_notice: { who: 'avi', say: 'They will. On Sunday evening, doing their expenses. With my name on their lips.', do: 'frown', shot: 'close', then: 'paper' },

    t1: { who: 'tomas', say: 'The youngest has just put something live, with good intentions, and now it is worse. She has gone white. Another one is saying: "Who was that?" Everybody can hear it. You are the senior.', do: 'stand', shot: 'close', seconds: 14, options: [
      { text: '"It does not matter who. Roll it back, together with me. You read out, I will type."', tone: 'honest', add: { fit: 10, craft: 4, nerve: 2 }, then: 't_back' },
      { text: '"Everybody out, I will do it alone."', tone: 'bold', add: { nerve: 4, fit: -8 }, then: 't_alone' },
      { text: '"It worked on my machine."', tone: 'funny', add: { fit: -2, nerve: 2, craft: -5 }, sets: 'machine', then: 't_machine' },
      { text: '"Whoever is asking who it was, please fetch water for everybody."', tone: 'bold', add: { nerve: 8, fit: 5 }, sets: 'laughed', then: 't_back' }] },
    t_back: { who: 'tomas', say: 'She reads out, her voice shakes at first, then it does not. In two years she is the one who does that for somebody else. That is the only thing I really collect.', do: 'nod', shot: 'close', then: 't2' },
    t_alone: { who: 'tomas', say: 'You repair it, you are the hero. And from tomorrow three people will never put anything live again.', do: 'frown', shot: 'close', then: 't2' },
    t_machine: { who: 'avi', say: 'Wonderful! Then we will send your machine to Hamburg. Does it have a passport?', do: 'laugh', shot: 'close', then: 't2' },
    t2: { who: 'tomas', say: 'The next day. All of them are tired. The report has to be written. You begin with the first sentence. Which one?', do: 'write', shot: 'board', options: [
      { text: '"Between 18:04 and 18:51, 212 people did not know what was going on."', tone: 'honest', add: { craft: 9, fit: 4 }, then: 't_first' },
      { text: '"Due to a human error ..."', tone: 'safe', add: { craft: -5, fit: -6 }, then: 't_human' },
      { text: '"Our system let one person put this live on her own at the worst moment. Why?"', tone: 'bold', add: { craft: 10, nerve: 2 }, then: 't_first' }] },
    t_first: { who: 'tomas', say: 'I would go on reading. That is the highest praise I have for a report.', do: 'nod', shot: 'close', then: 'paper' },
    t_human: { who: 'tomas', say: 'There are only human errors. The fog was not to blame, it was simply there.', do: 'think', shot: 'close', then: 'paper' },

    paper: { who: 'tomas', say: 'Something quieter. We want to build something big: one place that knows every rule of every customer. Two people have written a plan. Thirty-one pages. You are supposed to say something about it.', do: 'sit', shot: 'over', seconds: 16, options: [
      { text: 'What can we leave out, and still help Maria? I would begin with that half page.', tone: 'bold', secret: 'knows_simple', add: { craft: 11, fit: 3 }, sets: 'homework', then: 'p_cake' },
      { text: 'What happens to everybody else when this one place is down?', tone: 'honest', add: { craft: 10 }, then: 'p_down' },
      { text: 'Looks good to me. Very thorough.', tone: 'safe', add: { craft: -7, nerve: -5 }, then: 'p_lgtm' },
      { text: 'I would do it differently. From scratch. I have already got an idea.', tone: 'bluff', add: { fit: -7, nerve: 3 }, then: 'p_scratch' }] },
    p_cake: { who: 'tomas', say: 'Half a page. ... Laia told you about the cake. It does not matter, it is still the right question. It was lemon cake.', do: 'laugh', shot: 'close', then: 'p2' },
    p_down: { who: 'tomas', say: 'Then nobody travels. Page twenty-nine, in the footnote. You are the first one who asks before page twenty-nine.', do: 'nod', shot: 'close', then: 'p2' },
    p_lgtm: { who: 'tomas', say: 'Four letters: LGTM. Behind them there is a whole cemetery.', do: 'think', shot: 'close', then: 'p2' },
    p_scratch: { who: 'avi', say: 'They worked on it for three weeks. You for eleven seconds. It may even be better! But nobody will ever tell you.', do: 'frown', shot: 'close', then: 'p2' },
    p2: { who: 'tomas', say: 'By the way: you may use AI in our interviews, you are even supposed to. Imagine that it has written these two hundred lines, all the tests are green. When do you press "merge"?', do: 'lean', shot: 'over', options: [
      { text: 'When I can explain it to you without scrolling. It is mine from that moment on.', tone: 'honest', add: { craft: 9, fit: 2 }, then: 'ai_ok' },
      { text: 'When I have broken it twice. If I cannot break it, I have not understood it.', tone: 'bold', add: { craft: 8, nerve: 4 }, then: 'ai_ok' },
      { text: 'When it is green, it is green.', tone: 'bluff', add: { craft: -8 }, then: 'ai_green' }] },
    ai_ok: { who: 'tomas', say: 'Good. I do not mind who typed it. I want to know whose telephone rings at night.', do: 'nod', shot: 'close', then: 'star' },
    ai_green: { who: 'tomas', say: 'On the evening with the two hotel rooms, everything was green too. As green as the Ciutadella.', do: 'think', shot: 'close', then: 'star' },

    star: { who: 'avi', say: 'Now I am going to be annoying. Five stars is: it works. I want seven. What is a seventh star, if you are an engineer and nobody ever sees you?', do: 'lean', shot: 'close', seconds: 16, options: [
      { text: 'That somebody has thought of you before you noticed. She lands, and the taxi already knows that she is late.', tone: 'bold', secret: 'knows_star', add: { fit: 9, craft: 4 }, sets: ['seven', 'homework'], then: 'st7' },
      { text: 'That she never finds out what we did that night.', tone: 'honest', add: { fit: 6, craft: 5 }, sets: 'seven', then: 'st7' },
      { text: 'More features than the others.', tone: 'safe', add: { fit: -7, craft: -2 }, then: 'st5' },
      { text: 'First I would check whether we have the five. Everywhere. Also on the old telephone in the tunnel.', tone: 'bold', add: { craft: 6, nerve: 6 }, sets: 'seven', then: 'st_tunnel' }] },
    st7: { who: 'avi', say: 'Yes. And it is expensive, and nobody applauds. Everybody who stays here for long is a bit in love with things for which nobody applauds.', do: 'nod', shot: 'close', then: 'yours' },
    st5: { who: 'avi', say: 'That is four stars and a very long menu.', do: 'think', shot: 'close', then: 'yours' },
    st_tunnel: { who: 'avi', say: '... Ouch. The tunnel. Tomás, does it work in the tunnel? No, do not look it up. I can see it in your face.', do: 'laugh', shot: 'two', then: 'yours' },
    yours: { who: 'avi', say: 'Your turn. And please ask something that you would not dare to ask on the first day.', do: 'coffee', shot: 'over', options: [
      { text: 'You have grown to well over a thousand people. What was better when you were thirty?', tone: 'bold', add: { nerve: 6, fit: 5 }, then: 'y_thirty' },
      { text: 'Tomás, when did you last say no to Avi, and what happened?', tone: 'bold', add: { nerve: 8, fit: 3 }, then: 'y_no' },
      { text: 'What does this team put off every quarter, although everybody knows it?', tone: 'honest', add: { craft: 8 }, then: 'y_debt' },
      { text: 'How soon can one be promoted?', tone: 'safe', add: { fit: -6 }, then: 'y_prom' }] },
    y_thirty: { who: 'avi', say: 'The lunch. We all sat at one table, and everybody knew why every customer was angry. I miss the anger. That is why I still read the complaints, every morning. With coffee.', do: 'think', shot: 'close', then: 'end' },
    y_no: { who: 'tomas', say: 'On Monday. He said "are you sure?", I said "no, but it is still no". He laughed and brought me a croissant. On Wednesday he was right, but only a little.', do: 'laugh', shot: 'two', then: 'end' },
    y_debt: { who: 'tomas', say: 'The calendar. Time zones. There is one file that nobody opens without somebody else in the room. You have just volunteered, I believe.', do: 'laugh', shot: 'close', then: 'end' },
    y_prom: { who: 'tomas', say: 'You are not on board yet, and you are already asking about the upgrade. I respect it. But no.', do: 'think', shot: 'close', then: 'end' },

    hired: { who: 'avi', says: [{ needs: 'maria', say: 'A postcard from Maria! No, of course not, she is invented. But if she existed, she would have been at the school at ten to nine, thanks to you. I want you here.' }], say: 'I have no more annoying questions. It happens about twice a year. I want you here.', do: 'laugh stand', shot: 'two', then: 'hired2' },
    hired2: { who: 'tomas', say: 'Your helmet is already on the hook. Leave it there.', do: 'shake', shot: 'close' },
    pair: { who: 'tomas', say: 'I am for it, with a request: in the first month, please build nothing big. Take something out, once a week. If at the end there is less than before and nobody has noticed, there is cake.', do: 'stand shake', shot: 'close', then: 'pair2' },
    pair2: { who: 'avi', say: 'I had been hoping for something big. ... You see? He says no to me. Welcome to the team.', do: 'laugh', shot: 'two' },
    nocraft: { who: 'tomas', say: 'It is a no, and I will tell you the exact spot: you wanted to help quickly, before you had checked if we were standing firmly ourselves. In the fog that is how two rooms come about. Try it again, I would be glad.', do: 'stand shake', shot: 'close' },
    nofit: { who: 'avi', say: 'I am going to say no. You solve problems, you solve them well. But I listened for the person in the corridor, and she hardly came up. Next time you are stuck somewhere at night, look around you. Then come back.', do: 'stand shake', shot: 'close' },
  },
  ends: { hired: [{ needs: ['maria', '!machine'], then: 'hired' }, { needs: ['seven', 'laughed'], then: 'hired' }, { then: 'pair' }], failed: [{ low: 'craft', then: 'nocraft', why: 'They liked you, but you helped before you had checked that you were standing firmly.' }, { low: 'nerve', then: 'nocraft', why: 'They liked you, but thirty-one pages went past you without a question.' }, { then: 'nofit', why: 'They liked your solutions, but the person in the corridor hardly came up in them.' }] },
  dream: {
    start: 'k1', goals: [{ text: 'Get Avi to put a number on what he will give up', flag: 'number' }, { text: 'Never say "it works on my machine"', flag: '!machine' }],
    nodes: {
      k1: { who: 'avi', say: 'I have looked at who you turned down. Impressive. I have one worry: that you like being wanted more than you like working. Convince me quickly, I have a weakness for you.', do: 'shake lean', shot: 'wide', seconds: 15, options: [
        { text: 'Give me the ugliest ticket you have. I shall be here again at five, and we will talk then.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'k2' },
        { text: 'It was nice to be wanted. For two days. On the third I missed having something to mend.', tone: 'honest', add: { fit: 8 }, then: 'k2' },
        { text: 'I simply had better offers.', tone: 'bluff', add: { fit: -9, nerve: 2 }, then: 'k_offer' }] },
      k_offer: { who: 'tomas', say: 'Then there is a corridor for you. With a very nice carpet.', do: 'think', shot: 'close', then: 'k2' },
      k2: { who: 'tomas', say: 'Today I am not going to help you. I have made the fog thicker. Three hundred and forty, and the train drivers are on strike as well.', do: 'point', shot: 'screen', then: 'storm' },
      star: { who: 'avi', say: 'Now the real one. I want a machine that books, changes and argues with airlines, all by itself, by summer. Tomás says: not before next year. You would build it. Who is right?', do: 'stand', shot: 'two', seconds: 18, options: [
        { text: 'By summer for one kind of trip: Barcelona to London, there and back. It argues, but a person signs. Which others can wait?', tone: 'bold', add: { craft: 8, nerve: 4 }, then: 'k3' },
        { text: 'That depends on you. How many wrong bookings in a thousand would you defend, personally, on the telephone?', tone: 'honest', add: { nerve: 8, craft: 5 }, sets: 'number', then: 'k_num' },
        { text: 'By summer. With enough people anything is possible.', tone: 'bluff', add: { craft: -10 }, then: 'k_people' }] },
      k_num: { who: 'avi', say: '... Personally? With my name? ... One. One in a thousand. Tomás, write that down, and hide it from me.', do: 'think', shot: 'close', then: 'k4' },
      k_people: { who: 'tomas', say: 'Nine people do not get a table through a door any faster. They do discuss it better.', do: 'frown', shot: 'close', then: 'k4' },
      k3: { who: 'avi', say: 'The others can wait. Except New York. And Berlin. And ... all right. They can wait. That hurt.', do: 'laugh', shot: 'close', sets: 'number', then: 'k4' },
      k4: { who: 'tomas', say: 'My last question is short. In a year you are at home, it is three in the morning, and it rings. Why do you pick up?', do: 'lean', shot: 'close', seconds: 14, options: [
        { text: 'Because in a corridor somewhere somebody is sitting on a suitcase.', tone: 'honest', add: { fit: 9 }, sets: 'seven', then: 'yours' },
        { text: 'I do not. I have built it in such a way that it can wait until seven. If it rings anyway, I come, and I am very interested.', tone: 'bold', add: { craft: 8, nerve: 5 }, then: 'yours' },
        { text: 'Because it is in the contract.', tone: 'safe', add: { fit: -7, nerve: -3 }, then: 'yours' }] },
      dhired: { who: 'avi', say: 'I had prepared a speech. It has seven parts. I am going to leave out six of them, Tomás will be pleased. Yes. Please. Come.', do: 'laugh', shot: 'close', then: 'dhired2' },
      dhired2: { who: 'tomas', say: 'Up on the roof, quickly. The fog is gone, there was never any. Look: one, two, three aeroplanes over the sea, with their lights on, all in a row.', do: 'point', shot: 'wide', then: 'dhired3' },
      dhired3: { who: 'avi', say: 'In every one of them somebody is going home. And nobody up there is thinking of us. That is the seventh star. Welcome.', do: 'shake', shot: 'close' },
    },
    ends: { hired: [{ then: 'dhired' }], failed: [{ low: 'craft', then: 'nocraft', why: 'They wanted it to be you, but the fog was thicker.' }, { then: 'nofit', why: 'They wanted it to be you, but the person in the corridor went missing.' }] },
  },
};
