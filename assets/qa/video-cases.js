window.EGOWEAVE_QA_CASES = [
  {
    "id": 6,
    "family": "past",
    "type": "Action retrieval",
    "activity": "Bike repair",
    "video": "assets/qa/case_06.mp4",
    "poster": "assets/qa/case_06_0.jpg",
    "query": 32.0,
    "take": "georgiatech_bike_16_14",
    "sourceStart": 185.59382,
    "sourceQuery": 217.59382,
    "question": "What atomic action occurred approximately 16 seconds ago?",
    "options": [
      "C inflates the tire with the air pump.",
      "C inserts the lever into the wheel with his left hand.",
      "C places the wheel in between his legs with his both hands.",
      "C places his right foot on the base of the air pump."
    ],
    "answer": 0,
    "predictions": {
      "Base": 2,
      "LoRA": 2,
      "ARISE": 0
    },
    "duration": 41
  },
  {
    "id": 10,
    "family": "past",
    "type": "Key-step retrieval",
    "activity": "Bike repair",
    "video": "assets/qa/case_10.mp4",
    "poster": "assets/qa/case_10_0.jpg",
    "query": 31.25511,
    "take": "georgiatech_bike_07_8",
    "sourceStart": 0.0,
    "sourceQuery": 31.255115,
    "question": "Which keystep was being performed approximately 24 seconds ago?",
    "options": [
      "release the brake caliper",
      "remove the wheel",
      "remove the bicycle wheel from the bicycle fork",
      "Loosen the axle nut."
    ],
    "answer": 0,
    "predictions": {
      "Base": 2,
      "LoRA": 2,
      "ARISE": 0
    },
    "duration": 37.6
  },
  {
    "id": 27,
    "family": "present",
    "type": "Current key step",
    "activity": "Cooking",
    "video": "assets/qa/case_27.mp4",
    "poster": "assets/qa/case_27_0.jpg",
    "query": 32.0,
    "take": "uniandes_cooking_008_2",
    "sourceStart": 197.206,
    "sourceQuery": 229.206,
    "question": "Which keystep is being performed at the current time?",
    "options": [
      "Get pot from the countertop",
      "Get milk from the countertop",
      "Pour milk into the tea in the cup",
      "Get cinnamon stick from the countertop"
    ],
    "answer": 1,
    "predictions": {
      "Base": 2,
      "LoRA": 2,
      "ARISE": 1
    },
    "duration": 41
  },
  {
    "id": 23,
    "family": "present",
    "type": "Current action",
    "activity": "Rock climbing",
    "video": "assets/qa/case_23.mp4",
    "poster": "assets/qa/case_23_0.jpg",
    "query": 30.0,
    "take": "uniandes_bouldering_012_21",
    "sourceStart": 0.0,
    "sourceQuery": 30.0,
    "question": "What atomic action or actions occurred during the immediately preceding one-second interval?",
    "options": [
      "C grabs the orange hand hold with his left hand.",
      "C grabs the big green hand hold with his right hand.",
      "C grabs a yellow handhold with his right hand.",
      "C holds the chalk bag with both hands."
    ],
    "answer": 1,
    "predictions": {
      "Base": 2,
      "LoRA": 2,
      "ARISE": 1
    },
    "duration": 39
  },
  {
    "id": 46,
    "family": "future",
    "type": "Action anticipation",
    "activity": "Soccer",
    "video": "assets/qa/case_46.mp4",
    "poster": "assets/qa/case_46_0.jpg",
    "query": 32.0,
    "take": "iiith_soccer_002_4",
    "sourceStart": 92.76152,
    "sourceQuery": 124.76152,
    "question": "What atomic action is most likely to occur approximately 8 seconds from now?",
    "options": [
      "C juggles the ball with his legs.",
      "C juggles the ball with his right leg.",
      "C runs towards the basketball.",
      "C juggles the white ball with his right foot."
    ],
    "answer": 0,
    "predictions": {
      "Base": 1,
      "LoRA": 1,
      "ARISE": 0
    },
    "duration": 44
  },
  {
    "id": 44,
    "family": "future",
    "type": "Next action",
    "activity": "Music",
    "video": "assets/qa/case_44.mp4",
    "poster": "assets/qa/case_44_0.jpg",
    "query": 32.0,
    "take": "indiana_music_04_4",
    "sourceStart": 108.79434,
    "sourceQuery": 140.79434,
    "question": "Based on the actions observed so far, which local action does the camera wearer perform next?",
    "options": [
      "C puts the bow on the violin.",
      "C places her right hand on the piano.",
      "C removes her right hand from the piano.",
      "C applies vibrato to the note with her left hand."
    ],
    "answer": 3,
    "predictions": {
      "Base": 0,
      "LoRA": 0,
      "ARISE": 3
    },
    "duration": 41
  }
];
