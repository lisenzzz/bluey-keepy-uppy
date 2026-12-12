// Sound before print. A reel is one unbroken dramatic scene, followed by one invitation.
window.KEEPY_UPPY_LESSON = {
  id: "keepy-uppy-ep1",
  titleZh: "布鲁伊 · 红气球飞高高",
  titleEn: "Keepy Uppy",
  knownAnchors: ["yes", "no", "red", "blue", "yellow", "tree", "mountain", "car", "train", "moon", "rain", "river"],
  newTargets: ["balloon", "up", "down", "fan", "pop"],
  phonicsTargets: ["/b/ 单音 → blue · balloon", "/p/ 单音 → pop!"],

  chapters: ["红色的小秘密","别让气球落地","风来了","草坪上的惊喜"],
  // L1 uses one concrete word at a time. L2 adds a short connected phrase.
  // Words within an array are voiced separately by each sister.
  act2Steps: {
    b: { id:"teach_single_b", sound:true, words:["b"], bingoAudio:["bingo_single_b"], blueyAudio:["bluey_single_b"] },
    balloon: {id:"teach_words_b", words:["blue","balloon"], bingoAudio:["bingo_blue","bingo_balloon"], blueyAudio:["bluey_blue","bluey_balloon"], plus:"story_red"},
    p: {id:"teach_single_p", sound:true, words:["p"], bingoAudio:["bingo_single_p"], blueyAudio:["bluey_single_p"]},
    pop: {id:"teach_word_pop", words:["pop!"], bingoAudio:["bingo_word_pop"], blueyAudio:["bluey_word_pop"], plus:"story_last"}
  },
  targets: {
    find: {x:1030,y:236,label:"Red",hint:"find_red",plus:"story_red"},
    tap: {x:640,y:438,label:"Up!",hint:"act3_tap_up",plus:"story_up"},
    fan: {x:251,y:322,label:"Fan",hint:"act3_find_fan",plus:"story_fan"}
  },
  act1Steps: [
    {"id": "sofa", "chapter": 1, "duration": 50, "event": "find", "cues": [2.0, 6.0, 10.0, 15.0, 19.0, 24.0, 28.0, 32.0, 36.0, 40.0, 45.0]},
    {"id": "nose", "chapter": 1, "duration": 55, "event": "b", "cues": [1.5, 6.0, 11.0, 16.0, 21.0, 26.0, 30.0, 35.0, 40.0, 45.0, 50.0]},
    {"id": "blue", "chapter": 2, "duration": 55, "event": "balloon", "cues": [1.5, 6.0, 11.0, 16.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0]},
    {"id": "up", "chapter": 2, "duration": 55, "event": "tap", "cues": [1.5, 5.0, 10.0, 15.0, 20.0, 24.0, 29.0, 34.0, 39.0, 44.0, 49.0, 52.0]},
    {"id": "fan", "chapter": 3, "duration": 50, "event": "fan", "cues": [1.0, 6.0, 11.0, 16.0, 21.0, 25.0, 29.0, 34.0, 38.0, 43.0, 47.0]},
    {"id": "wind", "chapter": 3, "duration": 55, "event": "p", "cues": [1.4, 6.0, 11.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0]},
    {"id": "pop", "chapter": 4, "duration": 55, "event": "pop", "cues": [1.0, 6.0, 11.0, 16.0, 20.0, 24.0, 29.0, 33.0, 37.0, 41.0, 46.0, 50.0]},
    {"id": "play", "chapter": 4, "duration": 45, "event": "end", "cues": [1.0, 6.0, 10.0, 14.0, 18.0, 22.0, 26.0, 30.0, 34.0, 37.0, 40.0, 42.5]},
  ]
};
