/**
 * MYTHS DATA
 * -----------
 * Add new myths to the MYTHS array. Each entry needs a unique `id`.
 * These are original retellings of public-domain myths.
 *
 * Fields:
 *  - id: unique slug (used in the URL hash)
 *  - title: myth title
 *  - origin: culture/tradition
 *  - region: geographic area
 *  - theme: short theme label
 *  - readTime: estimated read time
 *  - summary: one-line teaser (shown on cards)
 *  - story: array of paragraphs (the retelling)
 *  - moral: a short takeaway line
 *  - sourceNote: public-domain source note
 */
const MYTHS = [
  {
    id: "prometheus-fire",
    title: "Prometheus Steals Fire",
    origin: "Greek",
    region: "Ancient Greece",
    theme: "Defiance & Gift",
    readTime: "2 min read",
    summary: "A Titan defies the king of the gods to give humanity a spark that will change everything.",
    story: [
      "In the early days, when humans huddled in the cold and dark, the gods kept fire for themselves on high Olympus. Zeus, wary of mortal ambition, declared that the flame would never leave his halls. To him, fire was power, and power was not meant for fragile hands.",
      "Prometheus, a Titan who had shaped humankind from clay, could not bear to watch them suffer. He saw their cleverness, their hunger to create, and he loved them for it. So he crept into the divine workshops, lit a hollow fennel stalk from the sacred blaze, and carried the glowing ember down to earth hidden against his chest.",
      "When the first fires bloomed among mortals, the world changed. Meat was cooked, tools were forged, and nights became places of stories instead of fear. Humanity took its first real step toward civilization.",
      "Zeus raged at the theft. He chained Prometheus to a lonely mountainside, where an eagle visited him each day. Yet the gift could not be taken back. The fire already lived in human hands—and in human minds."
    ],
    moral: "A single brave act can ignite a future no power can undo.",
    sourceNote: "Inspired by ancient Greek mythic tradition (public domain)."
  },
  {
    id: "odin-eye",
    title: "Odin's Price for Wisdom",
    origin: "Norse",
    region: "Scandinavia",
    theme: "Sacrifice & Wisdom",
    readTime: "2 min read",
    summary: "The Allfather trades something precious for a drink from the well of knowledge.",
    story: [
      "Odin, the Allfather, ruled from Asgard but was never satisfied with what he knew. He understood that a ruler who cannot see the truth is only guessing, and the fate of the worlds—woven toward Ragnarök—demanded more than guesses.",
      "Beneath the roots of Yggdrasil, the great world-tree, lay Mímir's well. Its waters held memory and wisdom deeper than any sea. Mímir, its guardian, knew the value of every sip. When Odin arrived and asked to drink, Mímir named his price: one of Odin's eyes.",
      "Odin did not bargain. He tore out his own eye and placed it in the well's dark water. The surface rippled, accepted the offering, and Mímir handed him the horn. Odin drank, and the weight of hidden knowledge settled behind his remaining eye.",
      "He returned to Asgard changed—poorer in sight, richer in vision. From then on, Odin was the one-eyed god who saw further than any being with two."
    ],
    moral: "True wisdom often asks for something you are afraid to lose.",
    sourceNote: "Inspired by Norse mythic tradition preserved in the Poetic and Prose Eddas (public domain)."
  },
  {
    id: "amaterasu-cave",
    title: "Amaterasu and the Heavenly Cave",
    origin: "Japanese",
    region: "Japan",
    theme: "Light & Community",
    readTime: "2 min read",
    summary: "When the sun goddess hides in grief, the world goes dark—and the gods must lure her back.",
    story: [
      "Amaterasu, goddess of the sun, brought warmth and order to the heavens. But her brother Susanoo, wild and reckless, tore through her realm—ruining her fields, startling her attendants, and leaving chaos in his wake. Wounded by his disrespect, Amaterasu retreated into a rocky cave and sealed the entrance behind her.",
      "Without her, light vanished. Crops withered, spirits grew restless, and a cold gloom settled over heaven and earth alike. The other gods gathered outside the cave and pleaded, but the stone would not move.",
      "Then the goddess Ame-no-Uzume hatched a plan. She overturned a tub, danced wildly upon it, and made the gathered gods roar with laughter. Curious at the sound of joy in a darkened world, Amaterasu cracked the cave open and asked what could possibly be so funny.",
      "\"We celebrate,\" they said, \"because we have found a deity more radiant than you.\" As Amaterasu peeked out, they held up a mirror. Startled by her own brilliance reflected back, she stepped forward—and the gods pulled her into the light.",
      "The cave was sealed behind her, and the sun returned to the sky."
    ],
    moral: "Even the brightest light can falter; sometimes it takes community to bring it back.",
    sourceNote: "Inspired by Japanese Shinto mythic tradition (public domain)."
  },
  {
    id: "ra-secret-name",
    title: "Ra and the Secret Name",
    origin: "Egyptian",
    region: "Ancient Egypt",
    theme: "Cunning & Power",
    readTime: "2 min read",
    summary: "The goddess Isis uses patience and craft to learn the sun god's most guarded secret.",
    story: [
      "Ra, the sun god, ruled the world by the power of his many names. Yet his true name—the one that held his deepest power—was hidden in his heart, known to no one. As Ra aged, he drooled as he slept, and his saliva fell upon the earth.",
      "Isis, wise and ambitious, gathered the divine clay and shaped it into a serpent. She placed it along Ra's path, and when he passed, the serpent struck. The venom burned through him with a pain he could not name, for he himself had not created it.",
      "Writhing, Ra called for the gods to help him. Isis came forward and said, \"I can heal you, but only if I know your true name. A spell works only when it speaks the name of its target.\"",
      "Ra resisted, offering lesser names, but the poison would not yield. At last, worn down by pain, he let the secret name pass from his heart to hers. Isis spoke it, wove her spell, and the venom left him.",
      "Ra lived, but something had shifted. The knowledge of his secret now belonged to another, and with it, a share of his power."
    ],
    moral: "Power guarded by pride can be undone by patience and wit.",
    sourceNote: "Inspired by ancient Egyptian mythic tradition (public domain)."
  },
  {
    id: "ganesha-race",
    title: "Ganesha and the Race Around the World",
    origin: "Indian",
    region: "India",
    theme: "Wisdom & Devotion",
    readTime: "2 min read",
    summary: "Two brothers race to circle the world, but only one understands what 'the world' truly means.",
    story: [
      "One day, the sage Narada brought a magnificent fruit to the divine household of Shiva and Parvati, declaring it a prize for the one who could circle the world three times and return first. Their two sons, Kartikeya and Ganesha, both wanted it.",
      "Kartikeya, swift and bold, leapt onto his peacock and soared across mountains, oceans, and forests. He flew with the confidence of youth, certain that speed would win the day.",
      "Ganesha, round-bellied and riding a small mouse, knew he could never match his brother's pace. He stood still for a moment, thinking. Then he smiled, folded his hands, and walked slowly around his parents three times.",
      "When Kartikeya returned, breathless and triumphant, he found Ganesha already holding the fruit. \"How?\" he demanded. Ganesha bowed and said, \"My parents are my world. To circle them is to circle all that matters.\"",
      "Shiva and Parvati smiled. The fruit was his, not because he was fastest, but because he understood the meaning behind the challenge."
    ],
    moral: "Cleverness is not just speed of body, but clarity of mind.",
    sourceNote: "Inspired by Hindu mythic tradition (public domain)."
  },
  {
    id: "inanna-descent",
    title: "Inanna's Descent to the Underworld",
    origin: "Mesopotamian",
    region: "Ancient Sumer",
    theme: "Courage & Renewal",
    readTime: "2 min read",
    summary: "The queen of heaven journeys into the land of the dead and returns transformed.",
    story: [
      "Inanna, queen of heaven, set her sights on the one realm she did not rule: the underworld, governed by her sister Ereshkigal. Dressed in her finest regalia—crown, jewels, and royal robes—she descended through seven gates, determined to claim power there too.",
      "At each gate, the keeper demanded a piece of her finery. Her crown, her necklace, her staff, her garments—one by one, they were taken. By the time she stood before her sister's throne, Inanna was stripped of everything that marked her as a queen.",
      "Ereshkigal struck her down. Inanna hung lifeless, and with her absence the world above began to wither. But Inanna had planned ahead. Her faithful servant sought help, and the gods fashioned two small beings who slipped into the underworld and comforted Ereshkigal in her pain.",
      "Grateful, Ereshkigal granted them a boon. They asked for Inanna's body and restored her to life. Inanna rose and returned to the world above—but she was no longer the same. She had learned that even a queen must face loss to truly understand life."
    ],
    moral: "Going through darkness can strip us down, but it can also remake us.",
    sourceNote: "Inspired by the ancient Sumerian mythic tradition (public domain)."
  },
  {
    id: "hero-twins",
    title: "The Hero Twins and the Lords of Death",
    origin: "Mayan",
    region: "Mesoamerica",
    theme: "Resilience & Cleverness",
    readTime: "3 min read",
    summary: "Two brothers outwit the rulers of the underworld in a deadly game of tricks.",
    story: [
      "Hunahpu and Xbalanque, the Hero Twins, were ballplayers whose games echoed so loudly they disturbed the Lords of Xibalba, the underworld. Annoyed by the noise, the lords summoned the twins to their dark realm, hoping to destroy them as they had destroyed the twins' father before them.",
      "Xibalba was a place of traps. There were houses of darkness, blades, jaguars, and fire. But the twins were clever. They sent a mosquito ahead to learn the lords' names, refusing to be fooled by wooden decoys. When challenged to deadly trials, they used wit instead of brute force, surviving each night by outthinking the danger.",
      "At last, the lords demanded a ballgame. The twins played along, even allowing themselves to be \"defeated\" when the game required it. They were burned and their remains cast into a river—but this, too, was part of their plan. From the water they returned, disguised as humble performers.",
      "They performed miracles before the lords, even sacrificing and reviving each other. Delighted, the lords begged to be part of the trick. The twins obliged—and did not bring them back.",
      "With the lords humbled, the Hero Twins rose from Xibalba. One became the sun, the other the moon, and their story became a promise that cleverness and courage can outlast even death."
    ],
    moral: "When force fails, wit and resilience can change the game.",
    sourceNote: "Inspired by the Mayan Popol Vuh tradition (public domain)."
  },
  {
    id: "maui-sun",
    title: "Māui Snares the Sun",
    origin: "Polynesian",
    region: "Hawaiʻi / Polynesia",
    theme: "Ingenuity & Perseverance",
    readTime: "2 min read",
    summary: "A demigod lassos the sun itself to give his people longer days.",
    story: [
      "In the old days, the sun raced across the sky in a hurry. It rose, sprinted overhead, and plunged into the sea before people could finish their work. Clothes stayed damp, food took too long to cook, and there was never enough daylight to live fully.",
      "Māui, the clever demigod, listened to his mother's complaints and decided the sun needed to be taught a lesson. He gathered strong ropes, some say woven from his sister's hair, and climbed to the mountain where the sun rose. There he built a wall of stone and waited.",
      "When the sun's first blazing rays appeared, Māui looped his ropes around them and held tight. The sun thrashed and burned, furious at being caught. \"Let me go!\" it roared. But Māui held on. \"You move too fast,\" he said. \"My people need more time.\"",
      "They struck a bargain. The sun would slow its journey across the sky, and Māui would let it go. From that day on, the days were long enough for work, rest, and stories told in the golden light of evening.",
      "People say that when the sun stretches low at the end of the day, it is still remembering the ropes of Māui."
    ],
    moral: "Big problems can yield to bold ideas and stubborn effort.",
    sourceNote: "Inspired by Polynesian (Hawaiian/Māori) mythic tradition (public domain)."
  },
  {
    id: "persephone-pomegranate",
    title: "Persephone and the Pomegranate Seeds",
    origin: "Greek",
    region: "Ancient Greece",
    theme: "Seasons & Longing",
    readTime: "2 min read",
    summary: "A mother’s grief and a daughter’s choice divide the year between light and shadow.",
    story: [
      "Persephone, daughter of Demeter, goddess of the harvest, was gathering flowers in a sunny meadow when the earth split beneath her feet. Hades, lord of the underworld, rose in his chariot and carried her down into the dark—before her mother could reach her.",
      "Demeter wandered the world with a torch, searching and grieving, and as her sorrow deepened the fields went barren. Crops withered, and hunger spread among mortals. At last Zeus ordered Hades to release Persephone, for the earth could not live without her return.",
      "Persephone was glad to go home, but before she left she ate pomegranate seeds in the underworld. In the old logic of the gods, food shared in that realm bound a guest to it. Because she had tasted its fruit, she could not stay above forever.",
      "So the year was divided. When Persephone returns to her mother, Demeter rejoices and the earth blooms. When she descends again, Demeter mourns—and the world grows cold and quiet until spring.",
      "That is why the seasons turn: a mother’s joy, a daughter’s journey, and seeds that tie them both to two worlds."
    ],
    moral: "Even in loss, cycles of return teach us how grief—and the year—must eventually turn.",
    sourceNote: "Inspired by ancient Greek mythic tradition (public domain)."
  },
  {
    id: "thor-world-serpent",
    title: "Thor Fishes for the World Serpent",
    origin: "Norse",
    region: "Scandinavia",
    theme: "Courage & Fate",
    readTime: "2 min read",
    summary: "Thor rows to the edge of the world with a fishing line—and something ancient answers.",
    story: [
      "Thor had heard of a challenge few would dare: in the deep ocean lurked Jormungandr, the World Serpent, so vast it encircled the earth and bit its own tail. To face it was to face the end of the world itself, early.",
      "Thor sought a boat far out at sea. The giant Hymir owned one, but spoke of fishing only in nearby shallows. Thor would not be limited. He brought a mighty ox head for bait, and together they rowed beyond the familiar waters, out where the sea darkens.",
      "There Thor cast his line and let the bait sink into the fathomless deep. The serpent struck. Thor planted his feet so hard they crashed through the bottom of the boat, braced against the gunwale, and pulled with all the strength of a god. Ocean boiled around them as the serpent rose, dripping and hissing.",
      "Face to face, Thor raised his hammer. But Hymir, terrified, cut the fishing line. Jormungandr slipped back into the depths with a roar that shook the waves, and Thor stood empty-handed, furious—and already vowing to meet it again.",
      "The two are fated to fight at Ragnarök, the end of days. Until then, Thor fishes on: a warning that some battles are postponed, not avoided."
    ],
    moral: "Bravery means facing the deep danger you cannot yet defeat—and returning unafraid.",
    sourceNote: "Inspired by Norse mythic tradition preserved in the Poetic Edda (public domain)."
  },
  {
    id: "urashima-taro",
    title: "Urashima Taro and the Undersea Palace",
    origin: "Japanese",
    region: "Japan",
    theme: "Time & Wonder",
    readTime: "3 min read",
    summary: "A kind fisherman visits an undersea palace—and discovers time moves differently below the waves.",
    story: [
      "Urashima Taro was a poor but kind-hearted fisherman. One day he found village children tormenting a small turtle, and he rescued it, carrying it gently to the shore and setting it free in the sea. The turtle looked back at him as if it understood.",
      "Days later the turtle returned, now great and shining, and offered him a ride to the Dragon Palace of the sea god, to thank him for his mercy. Urashima climbed onto its back and sank beneath the waves to coral gates and halls of pearl and crystal.",
      "There Princess Otohime welcomed him with feasts, music, and wonders. Days passed like moments. But at last Urashima thought of his aging parents and his home, and asked—though the princess’s eyes filled with tears—to return.",
      "She gave him a jewelled box, the tamatebako, and begged him never to open it. When he surfaced, his village was strange: no house he knew, no face he recognized. Generations had passed while he was below. Disoriented and heartsick, he lifted the lid.",
      "A white mist curled out, and in that instant the years he had borrowed caught up with him. Urashima became an old man at last in his own village—and people learned that even paradise cannot hold back time."
    ],
    moral: "Wonder can carry us far from home, but time waits for no one—not even in paradise.",
    sourceNote: "Inspired by Japanese folk tradition (public domain)."
  },
  {
    id: "isis-searches-osiris",
    title: "Isis Searches for Osiris",
    origin: "Egyptian",
    region: "Ancient Egypt",
    theme: "Love & Perseverance",
    readTime: "3 min read",
    summary: "Murdered and scattered, a king is found piece by piece by a love that refuses to let go.",
    story: [
      "Osiris was a beloved king of Egypt who taught people farming, law, and craft. His brother Set, consumed by envy, built a beautiful coffin fitted secretly to Osiris’s own body. At a feast he invited Osiris to lie in it—and slammed the lid, sealing his brother inside. The coffin was cast into the Nile and drifted to the sea.",
      "Isis, Osiris’s wife, refused despair. Disguising herself as an ordinary woman, she travelled the river asking everyone she met—especially children—what they had seen. At last she learned the coffin had washed ashore at Byblos, where a tree had grown around it and a king had made it a palace pillar. Isis won it back with patience and kindness, freed her husband’s body, and carried it home.",
      "But Set found the hiding place and, in rage, tore Osiris’s body into pieces and scattered them across Egypt. Undaunted, Isis took a reed boat and searched the marshes, gathering each piece, aided by gods and creatures along the way. Where she found a part, she laid it to rest with rites.",
      "Piece by piece she made him whole again, fanning breath into him with her wings. Osiris stirred—but he could not return fully to the living world. He became king of the dead, keeper of rebirth and the rising Nile, while Isis carried on, protecting the son he left her: Horus.",
      "Egypt was not made clean of grief. It was made whole by devotion—and by a love stubborn enough to search a country, piece by piece."
    ],
    moral: "Devotion is patient work: gathering what is broken, piece by piece, until hope can live again.",
    sourceNote: "Inspired by ancient Egyptian mythic tradition (public domain)."
  },
  {
    id: "savitri-death",
    title: "Savitri Outwits Death",
    origin: "Indian",
    region: "India",
    theme: "Love & Wisdom",
    readTime: "3 min read",
    summary: "Given one year with the husband she chose, Savitri follows Death himself—and wins him with questions.",
    story: [
      "Princess Savitri chose Satyavan, a woodcutter’s son living simply in the forest, though a sage warned her he was fated to die within the year. She would not choose safety over love. They married and lived humbly, happily, counting the days she knew were numbered.",
      "When the day came, Satyavan fell ill under a tree in the forest. A radiant figure stood by: Yama, god of death. Yama took Satyavan’s soul and turned to carry it away. But Savitri followed, refusing to leave, and spoke of duty, devotion, and the path they had chosen together.",
      "Yama, honoured by her resolve, offered her boons—anything except her husband’s life. She asked shrewdly, one by one: sight for her blind father-in-law, riches for his ruined kingdom, a hundred sons for her own father. Each time Yama granted it, and each time she asked for a little more.",
      "At last she asked for sons of her own—by Satyavan. Yama had already promised it. A man cannot have sons by a dead husband, and Death’s own word could not be broken. Trapped by his boon, Yama freed Satyavan’s soul and sent them both back to the forest.",
      "Savitri returned to find her husband waking beneath the tree, as if from deep sleep. Love had not shouted or fought. It had reasoned, endured, and asked exactly the right question."
    ],
    moral: "Love is strongest when joined with patience, courage, and clear thinking.",
    sourceNote: "Inspired by the Mahabharata tradition of India (public domain)."
  },
  {
    id: "gilgamesh-secret-life",
    title: "Gilgamesh Seeks the Secret of Life",
    origin: "Mesopotamian",
    region: "Ancient Mesopotamia",
    theme: "Mortality & Meaning",
    readTime: "3 min read",
    summary: "A king who has everything searches for a way to live forever—and learns what truly lasts.",
    story: [
      "Gilgamesh, mighty king of Uruk, had strength, fame, and walls no enemy could break. Then his dearest friend Enkidu died, and grief cracked his pride open. He could not bear it: if Enkidu could die, so could he. He set out to find Utnapishtim, the one man the gods had granted eternal life.",
      "The road was a journey through the impossible. Gilgamesh crossed mountains where scorpion-men guard the gate of the sun, passed through darkness where no light falls, and reached a garden of gem-bearing trees at the edge of the world. A ferryman rowed him across the Waters of Death to the sage who had survived the great flood.",
      "Utnapishtim told him of a plant on the ocean floor, the Old Man Becomes Young, that could restore youth. Gilgamesh tied stones to his feet and dived, seized the plant, and rose with it clutched in his hands—the secret of life at last.",
      "On the road home he stopped to bathe in a cool pool and left the plant unguarded on the bank. A serpent smelled it, stole it, and shed its skin as it slipped away—renewed, while the king watched, empty-handed.",
      "Gilgamesh returned to Uruk and walked its great walls with his ferryman. He could not outrun death. But the city he built, and the friend he loved, and the story itself would outlast them both."
    ],
    moral: "We cannot outrun death, but love, deeds, and stories can outlast us.",
    sourceNote: "Inspired by the Epic of Gilgamesh, the ancient Mesopotamian tradition (public domain)."
  },
  {
    id: "feathered-serpent-maize",
    title: "The Feathered Serpent and the People of Maize",
    origin: "Mayan",
    region: "Mesoamerica",
    theme: "Creation & Nourishment",
    readTime: "3 min read",
    summary: "The gods try mud, then wood—but only people made from maize can truly remember their makers.",
    story: [
      "In the beginning, as the Popol Vuh tells it, the creator gods—Tepeu and Gucumatz, the Feathered Serpent—looked at an empty world and decided to make beings who could speak, remember, and nourish the earth in return. First they shaped a person from mud.",
      "The mud person could talk, but had no understanding. It softened and dissolved in water, stood unsteadily, and thanked no one. The gods saw their first attempt could not hold the life they meant to give, and they unmade it.",
      "Next they carved people from wood. These figures were strong and multiplied, working without rest—but they had no souls and no gratitude. Arrogant and unmindful of their creators, they filled the world with noise and pride, until a great flood washed the wooden people away.",
      "So the gods ground yellow maize and white maize and gave it form. The maize people had flesh that could feel, a mind that could remember, and hearts that could give thanks. They spoke to the gods and the gods answered through rain, wind, and the turning seasons.",
      "That is why maize stands at the center of life in these stories: we are made of what truly nourishes us, and gratitude is what keeps the bond between makers and made alive."
    ],
    moral: "We are shaped by what truly nourishes us—and gratitude keeps that bond alive.",
    sourceNote: "Inspired by the Mayan Popol Vuh tradition (public domain)."
  },
  {
    id: "pele-fire-goddess",
    title: "Pele, the Fire Goddess",
    origin: "Polynesian",
    region: "Hawaiʻi",
    theme: "Fire & Creation",
    readTime: "2 min read",
    summary: "The fire goddess journeys island to island, settling at last in a crater of living flame.",
    story: [
      "Pele was a goddess of fire and volcanoes, born far across the sea. Driven by quarrels and a restless, searching heart, she journeyed north in a canoe, following signs and dreams toward a new chain of islands rising from the Pacific.",
      "On Kauaʻi she dug for a home with her digging stick, calling fire up from the earth—but the pit did not satisfy her. She moved on to Oʻahu, then Molokaʻi, then Maui, trying each island, none vast or fierce enough to hold her fire the way she needed.",
      "At last she came to the island of Hawaiʻi and climbed its great mountain, Kīlauea. There, in the crater of Halemaʻumaʻu, she found her true seat. Her chanting and dancing shook the ground, and the island began to grow—lava building new land grain by burning grain.",
      "Pele is honored with offerings of flowers, fruit, and respect, and her story is still told in chant and hula. Her fire destroys forests and homes, yet the same flow lays down fertile earth and lengthens the island’s shores."],
    moral: "The forces that destroy can also create—power asks for respect, not fear alone.",
    sourceNote: "Inspired by Hawaiian mythic tradition (public domain)."
  },
  {
    id: "ghatotkacha",
    title: "Ghatotkacha and the Night Battle",
    origin: "Indian",
    region: "Ancient India",
    theme: "Promise & Sacrifice",
    readTime: "3 min read",
    summary: "A gentle giant of the forest answers his father's call and turns the tide of a war in a single night.",
    story: [
      "During the years the Pandavas wandered in exile, Bhima, the strongest of the five brothers, married Hidimbi, a princess of the forest spirits. Before he rejoined his brothers, Hidimbi told him she was expecting their child. Bhima blessed the unborn boy and promised that whenever his father's family needed him, he would come.",
      "The child was Ghatotkacha, raised among the ancient trees by his mother. He grew with the strength of a storm and the heart of a devoted son. He could change his shape, stretch as tall as a mountain, and travel through the sky. Yet he remained gentle, and every evening he asked his mother to tell him stories of his father.",
      "Years later, the great war of the Mahabharata raged at Kurukshetra. When the fighting spilled into the night, the Pandavas faced fierce demon warriors who seemed impossible to stop. Yudhishthira, the eldest brother, thought of Bhima's promise—and at that very moment, a tremendous shadow fell across the moon.",
      "Ghatotkacha had heard the call. He bowed before his father and uncles, then rose into the dark sky like a moving mountain. With illusions, thunderous laughter, and a hundred changing forms, he scattered the enemy's night army and broke their confidence. The Kauravas turned at last to Karna, who held the Vasavi Shakti, a divine spear that could be used only once.",
      "Karna hurled the spear. Knowing his moment had come, Ghatotkacha spread himself across the sky to shield his kin, and the blow struck him down. As he fell, he grew vast enough to crush the enemy host beneath him. The Pandavas mourned him with tears and pride—a forest son who kept his promise and gave his life for those he loved."
    ],
    moral: "A promise kept with love can outweigh even the longest night.",
    sourceNote: "Inspired by the Mahabharata tradition (public domain)."
  },
  {
    id: "zeus-solstice-gift",
    title: "Zeus and the Solstice Gift",
    origin: "Greek",
    region: "Ancient Greece",
    theme: "Light & Generosity",
    readTime: "2 min read",
    summary: "On the darkest night of the year, Zeus sends light down the mountain so no hearth goes cold.",
    story: [
      "In the old days, the winter solstice was the longest, darkest night of the year. Snow sealed the mountain paths, the rivers slept under ice, and in the valleys below Olympus, small hearths burned low, afraid the light would never return.",
      "That year, the cold came early and stayed. Fires guttered in far villages, and children asked their mothers the question everyone was afraid to say aloud: had the sun gone for good?",
      "Zeus heard them from his throne above the clouds. He looked down at the dark valley and saw a hundred tiny flames doing their best against the night. The king of the gods, who was used to thunder and judgment, felt something quieter stir in him.",
      "So on the solstice night, Zeus lifted his hand and sent a gift down the mountain — not lightning this time, but light. A slow, kind radiance spilled through the passes, touching rooflines with gold and finding every hearth that still burned. Village by village, the dark loosened its grip.",
      "The people lit lanterns and set them in their windows, so the travellers on the snowy roads could find their way home. And every year after, on the darkest night, they remembered: even the king of thunder can choose to be gentle, and the smallest flame, shared, is enough to outlast the winter."
    ],
    moral: "On the darkest night, one shared light can carry a whole valley home.",
    sourceNote: "An original solstice retelling inspired by ancient Greek mythic tradition (public domain)."
  },
  {
    id: "the-nativity",
    title: "The Nativity",
    origin: "Christian",
    region: "Bethlehem",
    theme: "Light & Hope",
    readTime: "2 min read",
    summary: "On the darkest night of the year, a bright star leads travellers to a newborn king in a humble manger.",
    story: [
      "Long ago, in the small town of Bethlehem, the inns were full and the streets crowded. Travellers had come from every road for the census, and Mary and Joseph, weary from their journey, found no room anywhere — only a quiet stable at the edge of town.",
      "There, in the straw of the manger, Mary laid her newborn son. Outside, shepherds watched their flocks beneath a sky full of stars, when suddenly a brilliant light shone down and an angel appeared with glad news: a Saviour had been born that night in Bethlehem.",
      "The shepherds hurried through the dark streets and found the child exactly as the angel had said, lying in the manger, with Mary and Joseph beside him. They went away rejoicing, telling everyone they met.",
      "In the east, wise men who studied the stars saw a new bright star rising and understood what it meant. Leaving their homes and gifts of gold, frankincense, and myrrh behind, they followed its light across deserts and hills until it stopped over the little house in Bethlehem.",
      "There they knelt and opened their treasures before the child. And every Christmas since, families still light candles on the darkest nights of winter, remembering that first light — a star in the sky, and a small flame of hope in a stable, that changed the world."
    ],
    moral: "The brightest light often arrives in the humblest place.",
    sourceNote: "An original retelling of the Nativity story (public domain traditions)."
  }
];
