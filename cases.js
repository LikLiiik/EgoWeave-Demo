window.EGOWEAVE_QA_CASES = [
  {
    "id": 1,
    "family": "past",
    "type": "Action retrieval",
    "activity": "Prepare a cup of tea",
    "video": "assets/multimodal/tea-ego.mp4",
    "poster": "assets/multimodal/tea-ego.jpg",
    "query": 5,
    "question": "Which object moved into the center of the workbench?",
    "options": [
      "The tea tin.",
      "The cup.",
      "The kettle.",
      "The tray."
    ],
    "answer": 1,
    "duration": 19
  },
  {
    "id": 2,
    "family": "past",
    "type": "Action retrieval",
    "activity": "Sort tools into a tray",
    "video": "assets/multimodal/tools-ego.mp4",
    "poster": "assets/multimodal/tools-ego.jpg",
    "query": 5,
    "question": "Which tool went into the tray first?",
    "options": [
      "The wrench.",
      "The hex key.",
      "The screwdriver.",
      "The pliers."
    ],
    "answer": 0,
    "duration": 18
  },
  {
    "id": 3,
    "family": "present",
    "type": "Current action",
    "activity": "Prepare a cup of tea",
    "video": "assets/multimodal/tea-ego.mp4",
    "poster": "assets/multimodal/tea-ego.jpg",
    "query": 9,
    "question": "What is happening at the question point?",
    "options": [
      "The tea tin is moving.",
      "The cup is sliding away.",
      "Water is pouring into the cup.",
      "The kettle is returning to its starting position."
    ],
    "answer": 2,
    "duration": 19
  },
  {
    "id": 4,
    "family": "present",
    "type": "Current object state",
    "activity": "Sort tools into a tray",
    "video": "assets/multimodal/tools-ego.mp4",
    "poster": "assets/multimodal/tools-ego.jpg",
    "query": 9,
    "question": "Which tools are already in the tray?",
    "options": [
      "The wrench and screwdriver.",
      "The hex key and screwdriver.",
      "Only the screwdriver.",
      "The wrench and hex key."
    ],
    "answer": 3,
    "duration": 18
  },
  {
    "id": 5,
    "family": "future",
    "type": "Next action",
    "activity": "Prepare a cup of tea",
    "video": "assets/multimodal/tea-ego.mp4",
    "poster": "assets/multimodal/tea-ego.jpg",
    "query": 5,
    "question": "Which object will move toward the cup next?",
    "options": [
      "The tea tin.",
      "The kettle.",
      "The tray.",
      "The cup."
    ],
    "answer": 1,
    "duration": 19
  },
  {
    "id": 6,
    "family": "future",
    "type": "Next action",
    "activity": "Sort tools into a tray",
    "video": "assets/multimodal/tools-ego.mp4",
    "poster": "assets/multimodal/tools-ego.jpg",
    "query": 9,
    "question": "Which tool will move into the tray next?",
    "options": [
      "The wrench.",
      "The hex key.",
      "The screwdriver.",
      "The pliers."
    ],
    "answer": 2,
    "duration": 18
  }
];

window.EGOWEAVE_DEMOS = [
  {
    "id": "tea",
    "title": "Prepare a cup of tea",
    "events": [
      [
        1.5,
        "The cup moves to the center of the workbench."
      ],
      [
        5.5,
        "The kettle approaches the cup."
      ],
      [
        7.6,
        "Water pours into the cup."
      ],
      [
        11.0,
        "The kettle returns to the right."
      ],
      [
        14.0,
        "The tea tin moves beside the cup."
      ]
    ]
  },
  {
    "id": "tools",
    "title": "Sort tools into a tray",
    "events": [
      [
        1.7,
        "The wrench moves into the top slot."
      ],
      [
        5.8,
        "The hex key moves into the middle slot."
      ],
      [
        10.6,
        "The screwdriver moves into the bottom slot."
      ]
    ]
  }
];
