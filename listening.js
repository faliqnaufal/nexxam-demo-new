const listeningParts = [
  {
    title: 'Weekend Photography Workshop',
    type: 'Listening Part 1 · Form completion',
    audio: 'audio/weekend-photography-workshop.mp3',
    form: {
      introduction: 'You will hear a man calling an arts centre to book a weekend photography workshop.',
      example: ['First name', 'Daniel'],
      prefixes: {4:'Studio', 5:'£'}
    },
    questions: [
      ['Surname', ['Ellison'], 'Daniel spells his surname E–L–L–I–S–O–N.'],
      ['Session booked', ['Sunday morning'], 'Saturday morning is fully booked. Daniel accepts the Sunday morning session.'],
      ['Class start time', ['10:30','10.30','1030','10:30 am','10:30am','10.30 am','10.30am','10:30 a.m.','10.30 a.m.','ten thirty'], 'The receptionist says “half past ten”.'],
      ['Venue', ['Mill House'], 'The workshop takes place at Mill House, behind the arts centre.'],
      ['Room', ['2','two'], 'The website lists Studio Four, but the class has moved to Studio Two.'],
      ['Fee per person', ['45','£45','forty-five','forty five'], 'The fee is “forty-five pounds per person”.'],
      ['Item to bring in addition to a camera', ['memory card'], 'Daniel is asked to bring a memory card with some free space.'],
      ['Main photography topic', ['portraits'], 'The receptionist says, “The main focus is portraits.”'],
      ['Day by which payment is due', ['Thursday'], 'The receptionist holds the place until Thursday and asks for payment by then.'],
      ['Booking confirmation sent by', ['email','e-mail'], 'The centre sends confirmation by email after receiving payment.']
    ]
  },
  {
    title: 'A Visit to the Wetlands Centre',
    type: 'Visitor information',
    audio: 'audio/listening-2.mp3?v=2',
    audioNote: 'Read questions 11–14 when the narrator gives you time.',
    lines: [
      ['Narrator', 'You will hear a guide giving visitors some information about a wetlands centre. First, you have some time to look at questions eleven to fourteen.'],
      ['Guide', 'Good morning, everyone, and welcome to the wetlands centre. Before you head out, I’ll quickly go over what’s open today and where to find things.'],
      ['Guide', 'If you’ve booked a guided walk, check where it starts. Some of you may have an old leaflet that tells you to meet at the café. We’ve moved the starting point to the ticket shelter, just inside the main gate. Your guide will meet you there.'],
      ['Guide', 'If you’d rather explore on your own and you’ve got a pushchair with you, I’d take the reed loop. The boardwalk is wide and level all the way round. You can still visit the viewing tower, but there are steps for the last part, so I’d save that for another day if you’re on your own with the pushchair.'],
      ['Guide', 'There’s a wildlife hide halfway round the loop. If you have binoculars, take them with you. The birds tend to stay at the far end of the pool in the mornings, and they can be quite hard to see from the hide.'],
      ['Guide', 'One last thing about the routes. The river path is closed today. The water level has already gone down, but part of the railing was damaged, and we need to replace it before we can let people through.'],
      ['Narrator', 'Now you have some time to look at questions fifteen to twenty.'],
      ['Guide', 'Now, if you’ve brought a packed lunch, you’re welcome to eat it in the boat shed. We’ve put tables inside because the grass is still too wet to sit on.'],
      ['Guide', 'The classroom is around the corner. That’s where we’re running today’s craft session. Children can drop in and make a paper dragonfly. It usually takes about twenty minutes.'],
      ['Guide', 'Next to the classroom is the old pump house. The pumps are out of use now, and the building houses our flood exhibits. There are photographs of past floods, including one that shows just how high the water reached.'],
      ['Guide', 'If you didn’t bring binoculars, you can hire a pair at the reception desk. Just return them before you leave.'],
      ['Guide', 'And finally, we’re looking for volunteers to help with weekend visits. Our next induction is on the eighteenth of this month. We’ll show you around and explain what you’d be doing on a typical shift.'],
      ['Guide', 'If you’re interested, go to the centre website and fill in the volunteer form. We’ll email you the joining details once we’ve received it.'],
      ['Guide', 'That’s everything. Enjoy your visit, and do come and find me if you have any questions.']
    ],
    questions: [
      ['Where does the guided walk start now?', ['At the café','At the ticket shelter','At the viewing tower'],1,'The old leaflet says to meet at the café. The new meeting point is the ticket shelter just inside the main gate.'],
      ['Which route is recommended for someone with a pushchair?', ['The tower steps','The river path','The reed loop'],2,'The guide recommends the reed loop because its boardwalk is wide and level.'],
      ['What does the guide recommend bringing to the wildlife hide?', ['Binoculars','A bird guide sheet','A camera'],0,'The guide recommends binoculars because the birds tend to stay at the far end of the pool.'],
      ['Why is the river path closed?', ['The water is still rising.','A railing is damaged.','A bird is nesting there.'],1,'The water has gone down, but the damaged railing needs to be replaced before the path can reopen.'],
      ['Match the boat shed to its current use.', ['Indoor lunch area','Craft session','Flood exhibits','Binocular hire'],0,'Visitors can eat a packed lunch at the tables inside the boat shed.'],
      ['Match the classroom to its activity today.', ['Indoor lunch area','Craft session','Flood exhibits','Binocular hire'],1,'The craft session in the classroom lets children make a paper dragonfly.'],
      ['Match the pump house to its current use.', ['Indoor lunch area','Craft session','Flood exhibits','Binocular hire'],2,'The old pump house displays photographs of past floods.'],
      ['Match the reception desk to its service.', ['Indoor lunch area','Craft session','Flood exhibits','Binocular hire'],3,'Visitors can hire binoculars at the reception desk and return them before leaving.'],
      ['Date of the next volunteer induction', ['18','18th'], 'The guide says the induction is on the eighteenth of this month.', 'Write ONE NUMBER ONLY.'],
      ['How should prospective volunteers sign up?', ['At reception','Through the centre website','By phoning the café'],1,'The guide asks volunteers to fill in the form on the centre website. The centre sends joining details by email afterward.']
    ]
  },
  {
    title: 'Planning a Campus Survey',
    type: 'Academic discussion',
    audio: 'audio/listening-3.mp3?v=2',
    audioNote: 'Read questions 21–25 when the narrator gives you time.',
    lines: [
      ['Narrator', 'You will hear two students, Maya and Ben, discussing a campus survey with their tutor, Dr Patel. First, you have some time to look at questions twenty-one to twenty-five.'],
      ['Dr Patel', 'So, how’s the survey coming along? Last time, you were thinking about comparing exam results with the amount of time students spend in the library.'],
      ['Maya', 'We dropped that idea. We’d need access to exam results, and we don’t have that. Now we want to find out whether the type of task students are doing affects where they choose to study.'],
      ['Ben', 'Exactly. Someone reading on their own might go somewhere quiet, while someone working on a group presentation might need a room where they can talk.'],
      ['Dr Patel', 'That’s much easier to investigate. How will you get people to fill in the survey?'],
      ['Ben', 'I suggested putting a QR code on the library door. Maya thought we could use the design group chat, since we already know people there.'],
      ['Maya', 'But that would mostly reach our friends. Let’s share the link on the course forum first. We can try the other options later if we need more responses.'],
      ['Dr Patel', 'Good. And who’s testing the questionnaire before you share it?'],
      ['Maya', 'I’d planned to ask five students, but Ben’s found three more who can do it.'],
      ['Ben', 'Yes. That gives us eight students for the pilot. We’ll ask them to point out anything that’s unclear.'],
      ['Dr Patel', 'Speaking of that, you’ve asked students to rate the ambience. What exactly do you want them to rate?'],
      ['Maya', 'How quiet or noisy it is. I see what you mean. Someone could read “ambience” and think we’re asking about the lighting.'],
      ['Ben', 'Then let’s use “noise level” instead. Everyone will know what we mean.'],
      ['Dr Patel', 'Agreed. Now, you’re also observing two study areas. How are you going to count the students?'],
      ['Ben', 'I thought about taking photographs and counting people afterwards, but a tally sheet would be simpler.'],
      ['Maya', 'Let’s do that. We can make a mark on the sheet for each student we count.'],
      ['Narrator', 'Now you have some time to look at questions twenty-six to thirty.'],
      ['Dr Patel', 'Have you decided when to visit the two locations?'],
      ['Ben', 'I put two midday visits in the draft. It’s the easiest time for us to get there between classes.'],
      ['Maya', 'Wouldn’t that give us two snapshots of the same time of day? Let’s observe both locations once in the morning and once in the afternoon.'],
      ['Dr Patel', 'That would give you a better comparison. And what are you planning to write down?'],
      ['Ben', 'The location, the number of students, and what they’re doing, if we can tell. Should we include names if we recognise anyone?'],
      ['Dr Patel', 'No. Leave names out of the observation notes. You only need enough information to count students by activity.'],
      ['Maya', 'Right. For the presentation, I was going to show one percentage for each study area.'],
      ['Dr Patel', 'A single percentage won’t tell people much about the tasks. Use a table with the locations down the side and task types across the top. Put the actual counts in the cells.'],
      ['Ben', 'That makes sense. Oh, there’s one thing we should mention. The engineering building will be closed for repairs during our survey week. Some of those students might use the library instead.'],
      ['Dr Patel', 'Good point. Mention the building closure when you explain the findings. The study areas might be busier than usual.'],
      ['Maya', 'When would you like the short results summary?'],
      ['Dr Patel', 'I was going to ask for Thursday, but that’s when you’ll finish counting. Send it on Friday. A short paragraph and the table will be enough.'],
      ['Ben', 'Friday. Got it. I’ll update the plan this afternoon.']
    ],
    questions: [
      ['What is the revised aim of the survey?', ['To measure exam results','To connect task type with choice of study space','To rank libraries by floor area'],1,'Maya says they want to find out whether the type of task affects where students choose to study.'],
      ['Where will the survey link first be shared?', ['On the library door','In a design group chat','On the course forum'],2,'Maya suggests sharing it on the course forum first and trying the other options later if needed.'],
      ['How many students will take part in the pilot?', ['8','eight'], 'Maya planned to ask five students, and Ben found three more. Ben confirms eight in total.'],
      ['Which term will they use instead of “ambience”?', ['noise level'], 'Ben suggests “noise level” because “ambience” could also be understood as referring to lighting.'],
      ['What will they use to count students during observations?', ['A tally sheet','Photographs','An audio recording'],0,'Ben initially considered photographs. They agree to make a mark on a tally sheet for each student.'],
      ['When will they observe the locations?', ['Twice at midday','Once in the morning and once in the afternoon','Only in the afternoon'],1,'Maya suggests one visit in the morning and one in the afternoon at both locations.'],
      ['What should be omitted from the observations?', ['names','student names','students’ names'], 'Dr Patel tells them to leave names out of their observation notes.'],
      ['How should they present the main results?', ['A drawing of both rooms','Only a percentage for every area','A table showing locations by task with counts'],2,'Dr Patel asks for locations down the side, task types across the top and actual counts in the cells.'],
      ['What might influence the findings during the survey week?', ['A building closure','A change to exam grades','A new rule limiting group work'],0,'The engineering building will be closed for repairs, so some students may use the library instead.'],
      ['Day to send the short results summary', ['Friday'], 'Dr Patel mentions Thursday as the day they finish counting and asks them to send the summary on Friday.']
    ]
  },
  {
    title: 'Keeping Cities Cool at Night',
    type: 'Academic lecture',
    audio: 'audio/listening-4.mp3?v=2',
    audioNote: 'After the introduction, you have about 20 seconds to read questions 31–40.',
    lines: [
      ['Narrator', 'You will hear part of a lecture about how cities can stay cooler at night. You now have twenty seconds to read questions thirty-one to forty.'],
      ['Lecturer', 'Imagine walking home through a city on a summer evening. The sun went down an hour ago, yet you can still feel warmth coming off the pavement. Where is that heat coming from?'],
      ['Lecturer', 'During the day, buildings and paved surfaces absorb energy from the sun. They store some of that energy and release it as heat after sunset. That helps explain why a street can stay warm well into the evening.'],
      ['Lecturer', 'We wanted to see how much that effect could vary within a single neighbourhood. So we compared two streets. One was lined with mature trees, while the other had very little tree cover.'],
      ['Lecturer', 'Now, there’s an important distinction here. A pavement can be hot enough to feel through the soles of your shoes, but that tells us very little about the air around you. Since we were interested in what pedestrians experience, we measured air temperature.'],
      ['Lecturer', 'We installed the sensors at a height of one point five metres above ground, roughly at shoulder height. Each sensor sat inside a radiation shield, which kept direct sunlight off the instrument while allowing air to circulate. We recorded continuously for fourteen consecutive days, so we could follow how each street cooled from late afternoon through to the following morning.'],
      ['Lecturer', 'On the warmest night, the street with more trees was two point four degrees Celsius cooler than the street with less tree cover. That was the largest difference we recorded.'],
      ['Lecturer', 'But how much of that difference can we actually attribute to the trees? The two streets were aligned differently to the prevailing breeze. On one street, air could flow more freely along its length. That difference in airflow may have helped one street cool more quickly.'],
      ['Lecturer', 'There’s a practical question here for planners. When a council approves a tree-planting scheme, it’s easy to calculate what it will cost to buy and plant the trees. The expense that’s easier to overlook is watering. Young trees need regular watering through their first few summers, and that ongoing cost needs to be in the budget.'],
      ['Lecturer', 'In our follow-up study, we’ll look at reflective roofs. Suppose a roof stays cooler in the afternoon. Does anyone walking along the street below actually feel the benefit? We’ll investigate whether reflective roofs lower air temperatures where people walk.'],
      ['Lecturer', 'Finally, all our initial readings were taken in summer. In the next stage, we’ll repeat the measurements in winter, when the trees have lost their leaves and the buildings are being heated. That will help us see whether the difference between the two streets persists when conditions change.']
    ],
    questions: [
      ['What releases heat after sunset?', ['Stored heat in buildings and paved surfaces','Heat emitted only by trees','Air cooled by the coast'],0,'“They store some of that energy and release it as heat after sunset.”'],
      ['What temperature did the team measure?', ['air temperature'], '“We measured air temperature.”'],
      ['At what height were sensors installed?', ['1.5 metres','1.5','1.5 m','1.5 meters'], '“We installed the sensors at a height of one point five metres above ground.”'],
      ['What protected each sensor from direct sunlight?', ['radiation shield','a radiation shield'], '“Each sensor sat inside a radiation shield, which kept direct sunlight off the instrument.”'],
      ['Number of consecutive days of data collection', ['14','fourteen','14 days'], '“We recorded continuously for fourteen consecutive days.”'],
      ['Temperature difference on the warmest night, in degrees', ['2.4','2.4°C','2.4 °C','2.4 degrees Celsius'], '“The street with more trees was two point four degrees Celsius cooler.”'],
      ['What complicates the interpretation of the street difference?', ['Sensors could not record at night.','The streets were aligned differently to the breeze.','The comparison area was at the airport.'],1,'“The two streets were aligned differently to the prevailing breeze.”'],
      ['What cost should planners budget for when young trees are planted?', ['watering','watering costs','regular watering'], '“The expense that’s easier to overlook is watering.”'],
      ['What effect of reflective roofs will the follow-up investigate?', ['Whether they lower temperatures where people walk','Whether they reduce the number of buildings','Whether they stop coastal winds'],0,'“We’ll investigate whether reflective roofs lower air temperatures where people walk.”'],
      ['Additional season in the next stage', ['winter'], '“In the next stage, we’ll repeat the measurements in winter.”']
    ]
  }
];
