// Original teaching examples. Checks use zero-based answer positions or accepted text.
const ieltsLessons = [
  {
    name: 'Listening', format: 'About 30 minutes · 4 parts · 40 questions',
    guide: 'Preview the gaps before the audio starts. The test plays each recording once. Here you can replay it to locate a missed cue.',
    lessons: [
      {
        title: 'Catch a correction',
        method: 'In form completion, label the gap before you listen. A fee needs a number, a meeting point needs a place. Keep the first candidate in mind until you hear the speaker confirm or change it.',
        example: '“The train gets in at six, so shall we meet at ten past?” Arrival is 6.00. Meeting time is 6.10. Both numbers are true, but each answers a different question.',
        audio: 'Thanks for calling the cycle workshop. Our leaflet still says the introductory session costs thirty pounds. We reduced it to thirteen for students this term, and your student card is valid. We used to meet beside the main gate. It gets crowded, so please come to the courtyard instead. Leave your bike by the gate, though. The instructor will bring the tools.',
        checks: [
          ['Student fee in pounds · Write a number.', null, ['13'], 'Thirty is the old price. The reduced fee applies because the caller has a valid student card.'],
          ['Meeting point · Write ONE WORD.', null, ['courtyard'], 'The gate is for parking. “Instead” introduces the new meeting point.']
        ],
        drill: 'Write two brief instructions for a student who has read only the old leaflet. Include the price and the two locations.',
        model: 'Pay £13 with your student card. Leave your bike by the gate and meet the instructor in the courtyard.'
      },
      {
        title: 'Follow a route',
        method: 'Put yourself at the stated entrance. At every turn, update the direction you face. A landmark you pass is a checkpoint. Words such as “opposite”, “beyond” and “at the far end” locate the final answer.',
        example: 'On a north-up plan, a person facing west turns left to face south. If you keep facing the top of the page, you will choose the opposite side.',
        table: [['West','Centre','East'],['Glasshouse','Fountain','Café'],['Tool shed','Lawn','Orchard'],['Office','South gate','Shop']],
        audio: 'Enter through the south gate and walk north across the lawn to the fountain. Before we turn, look to your right. That building serves refreshments, and it is also where the volunteers collect their badges. Now turn left at the fountain and walk to the glasshouse. Turn left once more. Pass the first building on your right and continue to the south boundary. The last building on this side of the grounds is where you return your radio.',
        checks: [
          ['Where do volunteers collect their badges?', ['Shop','Glasshouse','Café'],2,'Facing north at the fountain, right is east. The café serves refreshments.'],
          ['Where do volunteers return the radio?', ['Office','Tool shed','Shop'],0,'The first left takes you west, the next south. Continue past the tool shed to the office.']
        ],
        drill: 'Give directions from the office to the orchard via the fountain. Say which way to turn each time.',
        model: 'Head north past the tool shed. Turn right at the glasshouse and go past the fountain to the café. Turn right again and walk south to the orchard.'
      },
      {
        title: 'Track a discussion',
        method: 'For a discussion between students, build a mental list of proposals, objections and decisions. A speaker can agree with a problem but reject the proposed solution. Listen to what both people finally commit to doing.',
        example: '“The interviews were useful, but coding another twenty would take too long.” The objection concerns time. It does not imply that the interviews were poor evidence.',
        audio: 'Maya said, I thought we could ask for more interviews. The sample is small. Leo replied, True, but the deadline is Friday. We have recordings from both sites and we have only analysed the first site. Maya answered, I had forgotten the other recordings. Let us compare those sites first. Leo said, Agreed. I could make a graph of the interview lengths. Maya replied, That would tell us how long people spoke, but our question is about their reasons for leaving. Could you group the reasons instead? Leo answered, Yes. I will put the categories into a table tonight.',
        checks: [
          ['Why do they postpone fresh interviews?', ['They cannot contact the participants.','They have relevant material still to analyse.','The second site rejected their proposal.'],1,'Leo mentions time, but the unused recordings are what persuade Maya to change course.'],
          ['What will Leo prepare?', ['A chart of recording lengths','A timetable for visits','A table of reasons'],2,'The graph is a suggestion. His final commitment is to group reasons in a table.']
        ],
        drill: 'Summarise the rejected proposal and the reason for rejecting it in one sentence.',
        model: 'They dropped the chart of interview lengths because duration would reveal little about why participants left.'
      },
      {
        title: 'Complete lecture notes',
        method: 'Use the headings in the notes to anticipate a sequence such as hypothesis, method, result and limitation. Check the grammar on both sides of each gap. A plural verb can signal a plural answer.',
        example: '“The team fitted screens to block sunlight.” In the note “Sunlight was blocked by ___”, the missing item is the device, screens. Copy the noun in the form you heard.',
        audio: 'A team studying urban ponds expected deeper water to remain cooler in summer. They installed sensors just below the surface of twelve ponds. Depth alone was a poor predictor of midday temperature. In fact, the strongest association was with shade from nearby trees. The equipment was removed in September. As a result, the team could draw no conclusions about winter. The next study will include sensors at several depths.',
        checks: [
          ['Write ONE WORD. Instruments placed near the surface were called ___.',null,['sensors'],'The plural verb “were” fits the plural noun. Several depths belong to the next study.'],
          ['Write ONE WORD. The strongest link was with the amount of ___ provided by trees.',null,['shade'],'Depth was the original hypothesis. “In fact” signals the result that displaced it.']
        ],
        drill: 'Explain why the study cannot tell us how deep water behaves in winter. Identify two limitations.',
        model: 'The team measured water only near the surface and stopped in September. The data cover neither deep water nor winter conditions.'
      }
    ]
  },
  {
    name: 'Reading', format: '60 minutes · 3 sections · 40 questions',
    guide: 'Build a short map of each passage. Locate the relevant sentence, then slow down to check the claim, its scope and its evidence.',
    lessons: [
      {
        title: 'False or Not Given?',
        method: 'Break a statement into who, what, when and how much. Choose True if the passage supports the complete claim, False if it contradicts a necessary part, and Not Given if a detail cannot be decided either way.',
        example: 'If a passage says “only members may borrow equipment”, a claim that visitors may borrow it is false. Whether members pay an annual fee is still unknown.',
        passage: 'In May, the university opened two study rooms until midnight on weekdays. The library itself continued to close at eight every evening. Both rooms were available to all registered students, although only postgraduates could reserve desks. During the trial, staff counted entries but did not record the length of individual visits.',
        checks: [
          ['Undergraduates were barred from both study rooms.', ['True','False','Not Given'],1,'“All registered students” includes undergraduates. Only desk reservations were restricted.'],
          ['Most visitors stayed longer than an hour.', ['True','False','Not Given'],2,'No visit durations were recorded. This does not establish that visits were short.']
        ],
        drill: 'Write a true statement about the difference between the library and the study rooms. Include the relevant days.',
        model: 'On weekdays during the trial, the study rooms stayed open four hours later than the library.'
      },
      {
        title: 'Match a heading',
        method: 'Read for the job of the paragraph. Is it reporting a problem, explaining a mechanism or testing a solution? Summarise that job in a few words before looking at headings. A repeated noun is a weak clue if it captures only one example.',
        passage: 'A. When the city installed drinking fountains, it placed them near busy crossroads. Yet meter readings showed that fountains on quiet paths supplied twice as much water. Interviews suggested that runners avoided stopping beside traffic, even when those sites were closer to home.\n\nB. To test that explanation, planners moved three fountains from crossroads to paths in the same neighbourhoods. They left three comparable fountains in place and tracked use for six weeks. Water use rose only at the relocated sites.',
        checks: [
          ['Which heading best covers paragraph A?', ['An unexpected pattern of use','How water meters work','A shortage of running paths'],0,'The paragraph contrasts predicted use at busy sites with higher use on quieter paths.'],
          ['What is the main purpose of paragraph B?', ['Estimating the price of relocation','Testing the effect of changing location','Explaining the original choice of sites'],1,'The relocated and unchanged fountains create a comparison. Cost is never discussed.']
        ],
        drill: 'Explain why “Interviews with runners” is too narrow for paragraph A.',
        model: 'The interviews offer one explanation. The main point is the contrast between foot traffic and actual water use.'
      },
      {
        title: 'Find the exact words',
        method: 'In completion tasks, use synonyms to locate the right sentence and then follow the instruction about copying words. Check the word limit, the article before the gap and whether the answer should be singular or plural.',
        passage: 'The archive once stored fragile maps in wooden drawers. When the building was renovated, conservators moved the maps into flat boxes made of recycled board. To keep ink from rubbing off, they slipped thin sheets of tissue paper between the maps. The boxes now stand on raised shelves, a precaution against minor floods.',
        checks: [
          ['Use TWO WORDS from the passage. The new containers are made of ___.',null,['recycled board'],'“Containers” points to boxes. The question asks for their material.'],
          ['Use TWO WORDS from the passage. What material were the protective sheets made of?',null,['tissue paper'],'The material follows “sheets of”. “Thin sheets of tissue paper” exceeds the limit.']
        ],
        drill: 'Make a two-column vocabulary note for “precaution” and “fragile”, with a paraphrase for each.',
        model: 'Precaution → a step taken to prevent damage. Fragile → easily damaged.'
      },
      {
        title: 'Separate the writer’s view',
        method: 'Yes, No and Not Given questions concern a writer’s position. Mark whose view each sentence reports. A change of voice after “however” or “in my view” can overturn an earlier quotation.',
        passage: 'Several employers argue that graduates should specialise from their first term because narrowly defined roles are easier to fill. That may be convenient for recruiters. In my view, however, students should encounter more than one discipline before choosing a specialism. A short placement can help them decide, although the quality of supervision matters more than the number of weeks spent at work.',
        checks: [
          ['The writer favours immediate specialisation.', ['Yes','No','Not Given'],1,'Employers favour it. The writer explicitly recommends exposure to several disciplines first.'],
          ['The writer believes paid placements are superior to unpaid ones.', ['Yes','No','Not Given'],2,'The writer weighs supervision against duration. Payment is never compared.']
        ],
        drill: 'Summarise the writer’s view of placements without overstating certainty.',
        model: 'A placement may guide a student’s choice of subject, particularly if the supervision is good.'
      }
    ]
  },
  {
    name: 'Writing', format: '60 minutes · Task 1 and Task 2',
    guide: 'Allow about 20 minutes for Task 1 (at least 150 words) and 40 for Task 2 (at least 250). Task 2 carries twice the weight. The models are original examples for comparison.',
    lessons: [
      {
        title: 'Task 1 · Tables and trends',
        method: 'Read the title, units and time span first. Find the largest movement and any change in rank. Write a short introduction and an overview. Group related figures into paragraphs so the reader can compare them without reconstructing the table.',
        example: 'From 20% to 30% is an increase of 10 percentage points. Relative to the starting value, the same change is a 50% increase. Use “rose to” for the final level and “rose by” for the change.',
        passage: 'Main way students travelled to campus at one university. Figures show the percentage of students surveyed in each year.',
        table: [['Mode','2010','2015','2020'],['Bus','45%','40%','35%'],['Car','30%','25%','15%'],['Bicycle','10%','20%','35%'],['On foot','15%','15%','15%']],
        checks: [
          ['Which overview captures both the biggest shift and the final ranking?', ['Cycling grew fastest and drew level with bus travel by 2020.','Car use fell because fuel became expensive.','Walking accounted for 15% in 2015.'],0,'Cycling gained 25 points and tied for first. The table gives no reason for the decline in car use.'],
          ['Which comparison is accurate?', ['The share of drivers fell by 15%.','The share of drivers halved.','Bus use fell by half.'],1,'The car share fell from 30% to 15%. A fall of 15 percentage points amounts to half the starting share.']
        ],
        drill: 'Summarise the main features of the table and make relevant comparisons. Write at least 150 words.',
        min: 150,
        model: 'The table compares the proportions of students at one university who used four different means of transport to reach campus in 2010, 2015 and 2020.\n\nOverall, cycling went from being the least common way of getting to university to sharing first place with the bus. Both motorised forms of transport lost ground, while the proportion of students who walked remained constant.\n\nIn 2010, buses carried 45% of students, three times the proportion who walked. The share travelling by bus then fell by five percentage points in each of the next two surveys, reaching 35% in 2020. Car travel followed a similar pattern, although its decline was steeper in the second half of the period. By 2020, just 15% of students drove to campus, half the figure recorded a decade earlier.\n\nIn contrast, the percentage of cyclists doubled from 10% to 20% between 2010 and 2015. It rose by a further 15 percentage points over the next five years. Walking accounted for 15% in all three surveys, which put it level with car travel in the final year.',
        review: 'The overview names the change in rank. The first detail paragraph compares declining modes. The last compares cycling with walking. Check that every cause you mention is actually shown in the data.'
      },
      {
        title: 'Task 1 · Processes and maps',
        method: 'For a process, trace the input, transformations, branches and final output. Use the passive when the material matters more than the operator. For maps, fix north and one unchanged landmark, then group changes by area or function.',
        example: 'Process outline: used glass → sorting → washing → crushing → melting → moulding → inspection. Rejected items return to the furnace. A useful overview mentions the recycling loop. “The glass is crushed before it is melted” makes the order explicit.',
        passage: 'Two campus plans show north at the top. Each row below runs from west to east. The central path and the southern entrance stay in the same position.',
        table: [['Area','2005','Today'],['North','Lawn and pond','Library and pond'],['West','Car park','Garden'],['Centre','Path','Path'],['East','Lecture hall','Extended lecture hall'],['South','Entrance','Entrance and cycle racks']],
        checks: [
          ['Which statement describes a replacement?', ['The library was extended.','The garden occupies the former car park.','The pond was relocated.'],1,'A different feature now occupies the same western site. The lecture hall is the feature that expanded.'],
          ['Which verb makes the loop in the glass process clear?', ['Rejected items are stored.','Rejected items are sold.','Rejected items are remelted.'],2,'Sending rejected glass back to the furnace repeats a previous stage.']
        ],
        drill: 'Write an overview and one detail paragraph for the campus maps. Mention one unchanged landmark, one replacement and one expansion.',
        model: 'Overall, the campus has gained a library and more space for teaching, while its main pedestrian route has remained in place. The changes also include a shift in the facilities provided for people travelling to the site.\n\nTo the west of the central path, a garden has replaced the car park. The lecture hall opposite has been extended, and cycle racks have been installed beside the southern entrance. In the north, a new library occupies the former lawn next to the pond.',
        review: 'This is a paragraph exercise. For a complete response, add an introduction and develop the remaining comparisons to meet the word requirement.'
      },
      {
        title: 'Task 2 · Develop both views',
        method: 'Underline every instruction in the prompt. If it asks for both views and your opinion, explain the reasoning behind each view and make your judgement clear. Build each paragraph around a claim, a mechanism and a concrete example. Show why the example supports your judgement.',
        passage: 'Some people think universities should require every student to complete a work placement. Others believe students should decide whether to do one. Discuss both views and give your own opinion.',
        checks: [
          ['Which thesis answers the decision in the prompt?', ['Work is increasingly important in modern society.','Placements have benefits and disadvantages.','Universities should guarantee access to placements but let students choose an equivalent project.'],2,'The third position specifies what the university should require and where students should have a choice.'],
          ['Which detail best develops the argument for a common requirement?', ['Students without professional contacts could gain access through a university allocation scheme.','Placements are very valuable because they are useful.','Some people prefer to study alone.'],0,'It identifies a group, a barrier and the mechanism that would reduce it.']
        ],
        drill: 'Write a complete response to the question above. Develop both views, make your own judgement clear and write at least 250 words.',
        min: 250,
        model: 'A work placement can give a student a first chance to see how a profession operates. Whether that experience should be compulsory depends in part on what the university can offer. I would require students to apply their knowledge in a practical setting, while allowing them to choose between a placement and a supervised project.\n\nThere is a strong case for making placements part of every degree. Students who already have relatives in a profession can often arrange a summer internship through personal introductions. Others may have no idea whom to approach. If a university takes responsibility for finding a suitable position for every student, access to a first professional reference becomes less dependent on family connections. A common placement period also lets lecturers prepare the whole class for specific tasks, such as presenting a proposal to a client.\n\nThe difficulty is that a compulsory placement can impose very different costs on different students. Someone who supports a family through evening work may struggle to accept an unpaid position that involves a long commute. Even a paid placement can be of limited value if the host has little time to supervise the student. In such cases, a well designed project on campus could provide more demanding work and more useful feedback. For instance, a computing student could build a booking system for a local charity and revise it after observing volunteers use it.\n\nUniversities should therefore secure enough supervised placements for students who want them and offer an equally rigorous alternative. Both routes could be assessed through a portfolio showing how the student responded to a real problem. This would preserve the educational purpose of practical experience while giving students some control over the circumstances in which they acquire it.',
        review: 'The first body paragraph explains why a requirement might widen access. The second tests that idea against cost and supervision. The conclusion gives both routes a common standard. Compare this structure with your own argument before borrowing any phrasing.'
      },
      {
        title: 'Task 2 · Revise an argument',
        method: 'Use separate editing passes. First check that every part of the question has an answer. Then read only the first sentence of each paragraph to test the sequence. Finally check sentence boundaries, articles, agreement, tense and repeated vocabulary.',
        passage: 'Question: Why do some commuters drive short distances, and what could make walking more attractive?\n\nDraft: “Everyone drives because cities are badly planned. Moreover, walking is extremely beneficial. Governments should improve the situation. This will solve the problem.”',
        checks: [
          ['Which revision explains a specific barrier?', ['Walking is advantageous for many reasons.','A busy road without a crossing can turn a five-minute walk into a long detour.','Authorities should take immediate action.'],1,'A physical obstacle explains why someone might drive even a short distance.'],
          ['Which proposal most directly addresses that barrier?', ['Create a safe crossing on the route to the station.','Produce a guide to fuel prices.','Build a car park farther from the city centre.'],0,'The crossing removes the detour. The other measures do not change the route for pedestrians.']
        ],
        drill: 'Rewrite the draft as one developed paragraph. Keep the scope realistic and explain how the proposed change would affect the decision to drive.',
        model: 'Some commuters drive to nearby stations because the most direct walking route crosses a busy road. Where the nearest pedestrian crossing is several streets away, the detour can make it difficult to catch a morning train. Installing a protected crossing opposite the station would shorten that journey and make walking a practical option for people who live nearby.',
        review: 'Read your last sentence without the previous one. Can a reader identify exactly what the proposal changes? Replace vague references such as “this situation” with the specific obstacle.'
      }
    ]
  },
  {
    name: 'Speaking', format: '11–14 minutes · 3 parts',
    guide: 'Practise aloud. Use the examples to notice structure, then change the details to fit your own experience. Listen back for pauses, word choice, grammar and clarity.',
    lessons: [
      {
        title: 'Part 1 · Give a real detail',
        method: 'Answer the question directly, then add a detail that explains it. A short memory or contrast often works better than a list. Match the tense of the question before you extend the answer.',
        example: '“Do you enjoy cooking?” — “Most evenings, yes. I spend all day at a screen, so chopping vegetables and watching a sauce come together is a good way to switch off.”',
        checks: [
          ['“Did you read much as a child?” Which opening matches the time frame?', ['I used to borrow comics from my cousin.','I have been reading right now.','I will read whenever I can.'],0,'“Used to” describes a past habit, and the personal detail gives you a natural follow-up.'],
          ['Which follow-up best explains “I prefer studying early”?', ['Study is important for everyone.','Early is the opposite of late.','The flat is quiet before my neighbours leave for work.'],2,'A specific feature of the morning explains the preference.']
        ],
        drill: 'Speak for about 20 seconds. Has the way you spend your weekends changed since you were at school? Use one past habit and one current detail.',
        model: 'Yes, quite a bit. At school I used to play cricket almost every Saturday. These days I usually meet a friend for breakfast and we walk home through the park. I still enjoy cricket, but it is much harder to get a whole team together.'
      },
      {
        title: 'Part 2 · Build a long turn',
        method: 'Use the preparation minute to note a setting, a problem, a turning point and a result. Add a sensory detail or a line of dialogue to help you recover the scene. During the talk, move between those notes instead of reading sentences.',
        passage: 'Describe an object that someone repaired for you. Say what it was, what was wrong, who repaired it, and explain why keeping it mattered to you.',
        example: 'One-minute notes: desk lamp / loose joint / uncle’s workbench / tiny leather washer / first flat. These are memory cues. The reason for keeping it is the thread that ties them together.',
        checks: [
          ['Which detail gives the listener a picture of the problem?', ['The object was very significant.','The lamp slowly bowed until the shade touched my book.','Repair is an essential skill.'],1,'The movement and the book show exactly how the lamp failed.'],
          ['Which ending answers why the speaker kept it?', ['The repair took twenty minutes.','The shade was green.','It was the first thing my sister bought me when I moved out.'],2,'The personal connection explains why replacing the lamp would have felt different.']
        ],
        drill: 'Take one minute to make your own notes, then speak for up to two minutes. Keep the model closed until you have finished.',
        model: 'The object I have in mind is a little green desk lamp. My sister gave it to me when I moved into my first flat. I had a mattress and a folding table at the time, so that lamp was one of the few things that made the room feel like mine.\n\nAfter about a year, the joint in the middle started slipping. I would sit down to read, and within a few minutes the shade would be resting on the book. I tried tightening the screw with a coin, which worked for about half an hour.\n\nOne Sunday I took it to my uncle. He repairs shoes, and I remember wondering what he could possibly do with a lamp. He opened the joint and showed me a thin ring that had worn away. Then he cut a tiny circle from a scrap of leather, punched a hole in it and fitted it under the screw. He handed it back and told me to try moving the arm. It stayed exactly where I put it.\n\nI still use it most evenings. I could easily have bought another one, but now the lamp reminds me of two people. It also changed the way I look at broken things. I usually try to work out which small part has failed before I replace the whole object.',
        review: 'The sequence moves from the room to the fault, then to the repair and its meaning. Which detail in your own story could you expand if you finish early?'
      },
      {
        title: 'Part 3 · Qualify a claim',
        method: 'Move from your experience to a wider group. Give a position, explain how it works and identify one condition under which it might change. Keep the qualification relevant to the question.',
        passage: 'Should governments encourage people to repair products instead of replacing them?',
        checks: [
          ['Which opening addresses public policy?', ['A repair voucher could make a small repair cheaper than a replacement.','My headphones stopped working yesterday.','I like old furniture.'],0,'It names a public intervention and a reason it could affect behaviour.'],
          ['Which qualification meaningfully limits that argument?', ['People own different things.','A voucher has little effect where spare parts are unavailable.','Products have changed over time.'],1,'Access to parts determines whether a lower price can actually lead to a repair.']
        ],
        drill: 'Answer aloud. Who should take more responsibility for reducing electronic waste, consumers or manufacturers? Explain a mechanism and one limit.',
        model: 'I would put more of the responsibility on manufacturers because they decide whether a product can be taken apart. If a battery is easy to replace, a phone can stay in use for several more years. Consumers still have a role, though. Even a repairable phone may end up in a drawer if its owner has no convenient way to sell or donate it.'
      },
      {
        title: 'Pronunciation and fluency',
        method: 'Group speech into units of meaning. Pause briefly between ideas and stress the word that carries the contrast. Record the same sentence twice, changing the stress. Ask whether a listener could tell what you were correcting.',
        example: '“I ordered the BLUE folder / but they sent the GREEN one.” The colours carry the correction. In “I ORDERED it / I didn’t BORROW it”, the contrast moves to the verbs.',
        checks: [
          ['Someone thinks your brother booked the tickets. Where would contrastive stress naturally fall in “I booked the tickets”?', ['Tickets','Booked','I'],2,'The disputed detail is the person who booked them.'],
          ['Which pause keeps the noun phrase together?', ['After the last train left / we shared a taxi.','After the / last train left we shared a taxi.','After the last / train left we shared a taxi.'],0,'The opening time clause forms a complete unit. Pausing inside “the last train” interrupts it.']
        ],
        drill: 'Say “We moved the meeting to Friday because the room was unavailable” twice. First correct the day, then explain the reason. Mark the words you stressed.',
        model: 'Correcting the day: “We moved the meeting to FRIDAY / because the room was unavailable.” Explaining the reason: “We moved the meeting to Friday / because the ROOM was UNAVAILABLE.”',
        review: 'Use the recording control in a Speaking practice paper for a longer self-check. Listen for clear endings, understandable stress and pauses that come between ideas.'
      }
    ]
  },
  {
    name: 'Grammar', format: 'Accuracy workshop · Writing and Speaking',
    guide: 'Read each sentence aloud. Identify the part that controls the grammar, make one change and explain why it works.',
    lessons: [
      {
        title: 'Find the real subject',
        method: 'Temporarily remove phrases beginning with “of”, “in” or “with” between the subject and verb. Decide whether the head noun is singular or plural. Put the detail back and read the sentence again.',
        example: '“The number of students in evening classes has risen.” The subject is the number. Compare “A number of students have withdrawn”, where a number of means several.',
        checks: [
          ['The proportion of passengers using both lines ___ stable last year.', ['were','was','have been'],1,'Proportion is singular. Last year places the observation in a finished period.'],
          ['A number of the sensors ___ failed since March.', ['has','is','have'],2,'Several sensors have failed. The plural noun controls the verb here.']
        ],
        drill: 'Repair both errors. “The cost of the two proposals differ, but the benefits of each plan is clear.”',
        model: 'The costs of the two proposals differ, but the benefits of each plan are clear.',
        review: 'Using plural “costs” makes the comparison explicit. A singular “cost” would require “differs”. Benefits is plural even though plan is singular.'
      },
      {
        title: 'Choose the time frame',
        method: 'Decide whether a period is finished, continues to the present or is projected. Use a past form for a finished observation, the present perfect for a change up to now, and a reporting phrase such as “is projected to” for forecasts.',
        example: '“In 2018, sales fell.” “Since 2018, sales have recovered.” “Sales are expected to peak in 2035.” The time phrase determines whether the result is observed or predicted.',
        checks: [
          ['Between 2005 and 2015, the share of rail journeys ___ from 8% to 13%.', ['rose','has risen','will rise'],0,'The interval ended in 2015. Rise is intransitive, and its past form is rose.'],
          ['The chart labels 2040 as a forecast. Which description preserves that status?', ['Demand reached 80 units in 2040.','Demand is projected to reach 80 units in 2040.','Demand has reached 80 units in 2040.'],1,'A projection describes a future estimate. Do not report it as an observed result.']
        ],
        drill: 'Use three sentences to describe a library that opened in 2012, has gained 600 members since then and expects to expand in 2030.',
        model: 'The library opened in 2012. It has gained 600 members since then. An extension is planned for 2030.'
      },
      {
        title: 'Articles and uncountable nouns',
        method: 'Ask whether the noun can be counted in this meaning. A singular countable noun usually needs a determiner. For an uncountable noun, use a measure or a more precise countable alternative when you need a number.',
        example: '“Research suggests” refers to the activity or body of knowledge. “A study suggests” refers to one investigation. Compare equipment with a device, advice with a recommendation, and information with a fact.',
        checks: [
          ['The lab bought ___ for the new course.', ['three equipments','three pieces of equipment','an equipment'],1,'Equipment is uncountable. Pieces carries the plural ending.'],
          ['Which sentence introduces one study and then refers back to it?', ['A study began in June. The study lasted a year.','Study began in June. A study lasted a year.','An study began in June. Study lasted a year.'],0,'Use a for a new singular countable noun and the once the reader knows which one.']
        ],
        drill: 'Rewrite naturally. “The tutor gave me an advice and two useful informations about the application.”',
        model: 'The tutor gave me some advice and two useful pieces of information about the application.'
      },
      {
        title: 'Control complex sentences',
        method: 'Choose the logical relationship before choosing a connector. Although introduces a clause, despite takes a noun phrase or an -ing form, and however can introduce a new sentence. Give every dependent clause a main clause.',
        example: '“Although rents fell, few tenants moved.” “Despite the fall in rents, few tenants moved.” “Rents fell. However, few tenants moved.” Each version preserves the contrast.',
        checks: [
          ['Which sentence is complete?', ['Although the fare was lower.','Despite the fare was lower, demand fell.','Although the fare was lower, demand fell.'],2,'Although introduces a dependent clause. “Demand fell” supplies the main clause.'],
          ['Which version avoids a comma splice?', ['The road reopened, buses returned.','When the road reopened, buses returned.','The road reopened, however buses returned.'],1,'When turns the first idea into a time clause, leaving a single main clause.']
        ],
        drill: 'Write two versions of this contrast, one with although and one with despite. “The service was reliable. It attracted few passengers.”',
        model: 'Although the service was reliable, it attracted few passengers. Despite its reliability, the service attracted few passengers.'
      }
    ]
  },
  {
    name: 'Vocabulary', format: 'Language workshop · All four skills',
    guide: 'Learn words in phrases. For each useful expression, store a meaning, a common partner and a sentence about your own experience.',
    lessons: [
      {
        title: 'Paraphrase without drift',
        method: 'Keep the original actor, time, direction and degree of certainty. Change one element of the phrasing at a time. Read the two versions side by side and ask whether one could be true while the other was false.',
        example: '“Few students submitted late” suggests a small proportion. “A few students submitted late” emphasises that some did. Neither phrase means nobody submitted late.',
        checks: [
          ['Closest to “The scheme may reduce delays on some routes”?', ['The scheme could shorten delays on certain routes.','The scheme prevents delays on most routes.','The scheme reduced delays nationwide.'],0,'Could preserves uncertainty and certain routes keeps the limited scope.'],
          ['“The policy was introduced after demand fell.” Which inference is safe?', ['The policy caused the decline.','The decline came first.','The policy reversed the decline.'],1,'The statement gives sequence alone. It says nothing about cause or recovery.']
        ],
        drill: 'Paraphrase “Nearly half of those surveyed were unwilling to move abroad” without changing the proportion or attitude.',
        model: 'Just under half of the respondents were reluctant to relocate to another country.'
      },
      {
        title: 'Choose natural word partners',
        method: 'Store a verb with the noun it commonly takes. Use “conduct a survey”, “draw a conclusion”, “meet a deadline” and “raise a concern”. Then practise changing tense or voice while preserving the pair.',
        table: [['Topic','Useful phrase','Example object'],['Education','gain access to','specialist tuition'],['Work','meet demand for','skilled technicians'],['Environment','reduce reliance on','private cars'],['Research','account for','seasonal changes']],
        checks: [
          ['The sample is too small to ___ a firm conclusion.', ['perform','draw','fulfil'],1,'Draw a conclusion is the usual combination for reasoning from evidence.'],
          ['A frequent bus service could reduce residents’ reliance ___ cars.', ['to','of','on'],2,'Reliance takes on. The verb form is “rely on”.']
        ],
        drill: 'Write two linked sentences about a college meeting local demand for skilled technicians. Use one other phrase from the table.',
        model: 'The college has opened an evening course to meet local demand for skilled technicians. Workers on rotating shifts can now gain access to specialist tuition.'
      },
      {
        title: 'Describe data precisely',
        method: 'Choose verbs for the shape of a change. “Peaked at” identifies a high point, “levelled off” describes a period of little change after movement, and “fluctuated” requires movement in both directions. Use “stood at” for a single value.',
        example: 'Use “a sharp increase” or “increased sharply”. A noun takes an adjective here, while a verb takes an adverb. Avoid “increased sharply up”, which repeats the direction.',
        table: [['Quarter','Q1','Q2','Q3','Q4'],['Orders','120','180','150','150']],
        checks: [
          ['Which summary is accurate?', ['Orders climbed steadily all year.','Orders peaked at 180 before settling at 150.','Orders doubled in the second quarter.'],1,'The peak occurs in Q2. The last two values are equal.'],
          ['How much higher were orders in Q4 than Q1?', ['25%','30%','20%'],0,'The increase was 30 orders on a base of 120. Divide by the initial value.']
        ],
        drill: 'Describe the movement from Q1 to Q2 twice, using a verb first and then a noun phrase.',
        model: 'Orders rose by 50% in the second quarter. There was a 50% rise in orders between the first and second quarters.'
      },
      {
        title: 'Qualify academic claims',
        method: 'Choose the strength of a claim to match its evidence. A survey records what respondents say. A correlation shows that two measures vary together. A proposed explanation needs language such as “may reflect” when other causes remain possible.',
        passage: 'One college surveyed 80 volunteers. Students who reported cycling to class also reported fewer late arrivals. The survey did not measure the distance between home and campus.',
        checks: [
          ['Which report stays closest to the evidence?', ['Cycling prevents lateness at every college.','All cyclists arrived on time.','In this sample, cycling was associated with fewer reported late arrivals.'],2,'The third version preserves the sample, the self-reported measure and the observed association.'],
          ['Which phrase introduces a plausible alternative explanation?', ['This pattern may partly reflect differences in travel distance.','This proves that distance was irrelevant.','The authors confirmed that cyclists lived closer.'],0,'Travel distance was unmeasured. It is a possibility, not a finding.']
        ],
        drill: 'Write a cautious recommendation for a college considering a cycling scheme. Include a condition and an outcome to measure.',
        model: 'The college could pilot a cycle scheme if safe routes are available. Comparing punctuality before and after the pilot among students with similar journey lengths would help assess its effect.'
      }
    ]
  }
];
