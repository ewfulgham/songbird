/* =====================================================================
   PRE-MADE HEROES (5th edition, SRD 5.1 classes, races, spells only)
   Every power has a fun name plus its official SRD name in (parentheses).
   Numbers are already worked out (proficiency +2 at levels 1-3).
   Character sheets do NOT mention the country (so you can print them
   tonight). Players write "Agent of: ____" by hand tomorrow.
   ===================================================================== */

window.ABILITY_INFO = {
  str: ["Strength", "Lifting, pushing, climbing, hitting hard"],
  dex: ["Dexterity", "Quick, balanced, sneaky, good aim"],
  con: ["Constitution", "Tough, healthy, never gives up"],
  int: ["Intelligence", "Knowing stuff, solving puzzles"],
  wis: ["Wisdom", "Noticing things, reading people"],
  cha: ["Charisma", "Charm, confidence, performing"]
};

window.CHARACTERS = {
  /* ------------------------------------------------------------------ */
  bard: {
    nick: "The Spellbound Dancer", cls: "Bard", race: "Half-Elf", forWho: "dancer", difficulty: "Tricky (lots of magic)",
    pitch: "Your dancing is MAGIC. When you dance, enemies stumble, friends feel brave, and wounds close up.",
    names: ["Juniper Vale", "Rosie Quickstep", "Celeste Starling"],
    look: "Pointed half-elf ears, a sparkly stage costume, silver castanets, and dancing shoes that click like rain.",
    why: ["A spymaster recruited you after a show", "You want to dance on every stage in the world", "Professor Finch once fixed your gramophone"],
    abil: { str: 8, dex: 15, con: 14, int: 10, wis: 12, cha: 17 }, saves: ["dex", "cha"], hitDie: "d8",
    lv: {
      1: {
        hp: 10, ac: 13, acNote: "costume armor", speed: 30, init: 2,
        skills: [["Performance", 5], ["Persuasion", 5], ["Deception", 5], ["Acrobatics", 4], ["Sleight of Hand", 4], ["Perception", 3], ["Insight", 3]],
        attacks: [["Dancer's Rapier", 4, "1d8+2", "slashing twirls, up close"], ["Throwing Dagger", 4, "1d4+2", "thrown 20/60 ft"]],
        canDo: [
          "Dance-fight with your <b>rapier</b> (+4 to hit, 1d8+2 damage).",
          "<b>Dazzling Taunt</b> an enemy from far away. Free, every turn!",
          "Give a friend an <b>Encore!</b> die (bonus action, 3 per day).",
          "Heal a friend from across the room with <b>Encore Heal</b>.",
          "Make an enemy fall over laughing with <b>Tickle Tango</b>.",
          "Talk, charm, and perform your way out of trouble."
        ],
        magic: { dc: 13, atk: 5, slots: "2 per day", note: "Spell save DC 13 = the number an enemy must roll to resist your magic." },
        powers: [
          { fun: "Encore!", srd: "Bardic Inspiration", kind: "Bonus action", uses: 3, text: "Strike a pose and point at a friend within 60 ft. They get a <b>d6</b> to add to ONE attack, check, or save in the next 10 minutes." },
          { fun: "Dazzling Taunt", srd: "Vicious Mockery, cantrip", kind: "Action · free", text: "An enemy within 60 ft that can hear you rolls a WIS save. If it fails: <b>1d4</b> damage AND disadvantage on its next attack." },
          { fun: "Glow Dancers", srd: "Dancing Lights, cantrip", kind: "Action · free", text: "Up to 4 floating lights that dance wherever you want (60 ft) for 1 minute. Concentration." },
          { fun: "Encore Heal", srd: "Healing Word, 1st level", kind: "Bonus action · slot", text: "A friend you can see within 60 ft heals <b>1d4+3</b> HP." },
          { fun: "Tickle Tango", srd: "Hideous Laughter, 1st level", kind: "Action · slot", text: "An enemy within 30 ft rolls a WIS save or falls down laughing and can't do anything. It tries again at the end of each of its turns and whenever it gets hurt. Concentration, up to 1 minute." },
          { fun: "Charming Curtsy", srd: "Charm Person, 1st level", kind: "Action · slot", text: "A person within 30 ft rolls a WIS save (easier if you're fighting them) or treats you like a friend for 1 hour. They know afterward!" },
          { fun: "Quick Change", srd: "Disguise Self, 1st level", kind: "Action · slot", text: "Look like a different person (face, hair, clothes) for 1 hour." }
        ],
        traits: [["Darkvision", "See in the dark up to 60 ft (in shades of gray)."], ["Fey Ancestry", "Hard to charm, and magic can't put you to sleep."], ["Concentration", "Only one Concentration spell at a time. If you get hurt, roll a CON save (DC 10) to keep it going."]],
        gear: "Costume armor, rapier, dagger, silver castanets (your magic instrument), ribbons, 1 Potion of Healing (heals 2d4+2), backpack, 10 coins"
      },
      2: {
        hp: 17, slots: "3 per day",
        changes: [
          { fun: "Natural Talent", srd: "Jack of All Trades", text: "Add <b>+1</b> to any ability check that isn't on your skill list (like Athletics, Stealth, or History)." },
          { fun: "Lullaby", srd: "Song of Rest", text: "During a short rest, if you dance or sing, every friend who heals by rolling Hit Dice heals an extra <b>1d6</b>." },
          { fun: "Spell slots: 3", srd: "", text: "You can now cast 3 slot spells per day (was 2)." },
          { fun: "NEW SPELL: Lullaby Waltz", srd: "Sleep, 1st level", text: "Roll <b>5d8</b>. Creatures within 20 ft of a spot you pick (up to 90 ft away) fall asleep, weakest first, until you run out of points. They sleep for 1 minute, or until hurt or shaken awake. (Doesn't work on enchanted objects like Dancing Swords.)" }
        ],
        tip: "Lullaby Waltz is amazing against a group of Static agents!"
      },
      3: {
        hp: 24, slots: "4 first-level + 2 second-level",
        changes: [
          { fun: "Heckle", srd: "Cutting Words, College of Lore", text: "When an enemy within 60 ft makes an attack, check, or damage roll, use your <b>reaction</b> and one Encore! die: roll it and SUBTRACT it from their roll. (Decide after they roll, before the DM says if it hits.)" },
          { fun: "Star Skills", srd: "Expertise", text: "Your best skills get even better: <b>Performance +7</b>, <b>Acrobatics +6</b>." },
          { fun: "Bonus Skills", srd: "Bonus Proficiencies", text: "You learned three new skills: <b>Stealth +4</b>, <b>Investigation +2</b>, <b>History +2</b>." },
          { fun: "Spell slots: 4 + 2", srd: "", text: "4 first-level slots AND 2 second-level slots per day." },
          { fun: "NEW SPELL: Vanishing Pirouette", srd: "Invisibility, 2nd level", text: "Touch yourself or a friend: <b>invisible</b> for up to 1 hour, until they attack or cast a spell. Concentration. Uses a 2nd-level slot." }
        ],
        tip: "Spin, vanish, reappear behind the villain. Dramatic!"
      }
    }
  },
  /* ------------------------------------------------------------------ */
  monk: {
    nick: "The Whirlwind Dancer", cls: "Monk", race: "Human", forWho: "dancer", difficulty: "Easy (fast and simple)",
    pitch: "Your dancing is a FIGHTING STYLE. Spins become kicks, leaps become dodges, and nobody can pin you down.",
    names: ["Mira Swift", "Tessa Quickstep", "Lark Delaney"],
    look: "A flowing practice outfit, soft dance slippers, hair tied up, always moving to a beat only you can hear.",
    why: ["You trained at a secret dance-fighting school", "Your dance teacher was secretly a spy", "You want to prove dancers are the toughest people alive"],
    abil: { str: 11, dex: 16, con: 14, int: 9, wis: 15, cha: 13 }, saves: ["str", "dex"], hitDie: "d8",
    lv: {
      1: {
        hp: 10, ac: 15, acNote: "Dance Guard (no armor)", speed: 30, init: 3,
        skills: [["Acrobatics", 5], ["Stealth", 5], ["Perception", 4], ["Performance", 3]],
        attacks: [["Twirl Staff", 5, "1d6+3", "up close"], ["Dance Kick", 5, "1d4+3", "up close"], ["Throwing Darts (10)", 5, "1d4+3", "thrown 20/60 ft"]],
        canDo: [
          "Attack with your <b>Twirl Staff</b> (+5 to hit, 1d6+3)...",
          "...then do a FREE bonus <b>Dance Kick</b> (+5, 1d4+3). Two hits every turn!",
          "Throw <b>darts</b> at far-away enemies.",
          "Leap, flip, and balance anywhere (Acrobatics +5).",
          "Sneak (Stealth +5) and spot danger (Perception +4)."
        ],
        powers: [
          { fun: "Combo", srd: "Martial Arts", kind: "Bonus action", text: "When you attack with your staff or a kick on your turn, you get one extra <b>Dance Kick</b> as a bonus action." },
          { fun: "Dance Guard", srd: "Unarmored Defense", kind: "Always on", text: "With no armor, your AC is <b>15</b> (10 + Dexterity + Wisdom). You're too quick to hit!" }
        ],
        traits: [["Human", "Humans are good at a little bit of everything (+1 to every ability score, already included)."]],
        gear: "Twirl Staff, 10 darts, practice outfit, dance slippers, a long silk ribbon, 1 Potion of Healing (heals 2d4+2), backpack, 5 coins"
      },
      2: {
        hp: 17, speed: 40,
        changes: [
          { fun: "Fast Feet", srd: "Unarmored Movement", text: "Your speed is now <b>40 ft</b> (was 30)." },
          { fun: "Rhythm Points: 2", srd: "Ki", text: "You have <b>2 Rhythm Points</b>. They refill after a short or long rest. Spend 1 to do ONE of the moves below as a bonus action." },
          { fun: "Whirlwind Combo", srd: "Flurry of Blows (1 point)", text: "After you attack, make <b>TWO</b> Dance Kicks instead of one." },
          { fun: "Dodge Dance", srd: "Patient Defense (1 point)", text: "Dodge as a bonus action: enemies have disadvantage to hit you until your next turn." },
          { fun: "Leap Step", srd: "Step of the Wind (1 point)", text: "Dash or Disengage as a bonus action, and your jumps go twice as far." }
        ],
        tip: "Whirlwind Combo = 3 attacks in one turn!"
      },
      3: {
        hp: 24,
        changes: [
          { fun: "Rhythm Points: 3", srd: "Ki", text: "You now have <b>3</b> Rhythm Points." },
          { fun: "Spin & Sweep", srd: "Open Hand Technique, Way of the Open Hand", text: "When you hit with a Whirlwind Combo kick, pick one: the enemy makes a DEX save (DC 12) or <b>falls down</b>; OR a STR save (DC 12) or gets <b>pushed 15 ft</b>; OR it can't use reactions until your next turn." },
          { fun: "Catch!", srd: "Deflect Missiles", text: "When an arrow, bolt, or thrown weapon hits you, use your <b>reaction</b>: reduce the damage by <b>1d10+6</b>. If that makes it 0, you CATCH it! Spend 1 Rhythm Point to throw it right back (+5 to hit)." }
        ],
        tip: "Sweep the villain's legs, then catch his tuning-fork dagger out of the air."
      }
    }
  },
  /* ------------------------------------------------------------------ */
  fighter: {
    nick: "The Soldier", cls: "Fighter", race: "Human", forWho: "maker", difficulty: "Easy (tough and simple)",
    pitch: "Shield up, sword ready. You stand between your friends and danger, and you're very hard to knock down.",
    names: ["Sergeant Max Hale", "Corporal Theo Brandt", "Lieutenant Sam Archer"],
    look: "Field jacket over chain mail, a battered shield painted with your country's emblem, boots that have marched a thousand miles.",
    why: ["You were the top cadet at the military academy", "You guarded the border and saw Static agents sneak across", "Your grandparent was a hero, and you want to be one too"],
    abil: { str: 16, dex: 14, con: 15, int: 13, wis: 11, cha: 9 }, saves: ["str", "con"], hitDie: "d10",
    lv: {
      1: {
        hp: 12, ac: 18, acNote: "chain mail + shield", speed: 30, init: 2,
        skills: [["Athletics", 5], ["History", 3], ["Insight", 2], ["Perception", 2]],
        attacks: [["Longsword", 5, "1d8+5", "up close"], ["Javelin (3)", 5, "1d6+3", "thrown 30/120 ft"]],
        canDo: [
          "Swing your <b>longsword</b> (+5 to hit, 1d8+5 damage!).",
          "Throw <b>javelins</b> at enemies far away.",
          "Stand in front of your friends. With AC 18, you're hard to hit.",
          "Heal yourself with <b>Grit</b> when things get rough.",
          "Climb, jump, lift, and shove (Athletics +5).",
          "Know your history (History +3). Great for talking to diplomats!"
        ],
        powers: [
          { fun: "Sword Master", srd: "Fighting Style: Dueling", kind: "Always on", text: "+2 damage when you fight with a sword in one hand. (Already added to your longsword.)" },
          { fun: "Grit", srd: "Second Wind", kind: "Bonus action", uses: 1, text: "Catch your breath and heal <b>1d10+1</b> HP. Refills after a short or long rest." }
        ],
        traits: [["Human", "Good at a little bit of everything (+1 to every ability score, already included)."]],
        gear: "Chain mail, shield (draw your country's emblem on it!), longsword, 3 javelins, field pack, compass, canteen, 1 Potion of Healing (heals 2d4+2), 10 coins"
      },
      2: {
        hp: 20,
        changes: [
          { fun: "Charge!", srd: "Action Surge", text: "Once, on your turn, take <b>one extra action</b>: attack again, or anything else. Refills after a short or long rest." },
          { fun: "Grit gets stronger", srd: "Second Wind", text: "Grit now heals <b>1d10+2</b>." }
        ],
        tip: "Charge! + longsword = two big hits in one turn."
      },
      3: {
        hp: 28,
        changes: [
          { fun: "Battle Instinct", srd: "Improved Critical, Champion", text: "Your attacks are <b>critical hits on a 19 OR 20</b>. (Critical hit = roll the damage dice twice!)" },
          { fun: "Grit gets stronger", srd: "Second Wind", text: "Grit now heals <b>1d10+3</b>." }
        ],
        tip: "Roll a 19? That's a critical hit for you. Roll those damage dice twice!"
      }
    }
  },
  /* ------------------------------------------------------------------ */
  ranger: {
    nick: "The Scout", cls: "Ranger", race: "Elf", forWho: "maker", difficulty: "Medium",
    pitch: "The eyes of the team: a sharp-eyed archer who reads tracks, knows the mountains, and never misses a detail.",
    names: ["Ash Farrow", "Wren Hollis", "Jory Fenwick"],
    look: "Sharp elf ears, a long scout's coat with a dozen pockets, binoculars, and a longbow across your back.",
    why: ["You mapped every mountain pass on the border", "You tracked a gang of gremlins for a whole winter", "You're the best shot in the Bureau, and you know it"],
    abil: { str: 12, dex: 17, con: 13, int: 11, wis: 14, cha: 8 }, saves: ["str", "dex"], hitDie: "d10",
    lv: {
      1: {
        hp: 11, ac: 14, acNote: "leather coat", speed: 30, init: 3,
        skills: [["Stealth", 5], ["Perception", 4], ["Survival", 4], ["Athletics", 3], ["Investigation", 2], ["Nature", 2]],
        attacks: [["Longbow", 5, "1d8+3", "range 150/600 ft"], ["Shortsword", 5, "1d6+3", "up close"]],
        canDo: [
          "Shoot your <b>longbow</b> from really far away (+5 to hit, 1d8+3).",
          "Fight up close with your <b>shortsword</b>.",
          "Spot hidden things (Perception +4) and sneak (Stealth +5).",
          "Track footprints and follow trails (Survival +4).",
          "Make a fake noise or object with <b>Decoy</b>.",
          "Never get lost in the mountains."
        ],
        powers: [
          { fun: "Decoy", srd: "Minor Illusion, cantrip", kind: "Action · free", text: "Make a sound or a small fake object (up to a 5-ft box) appear within 30 ft for 1 minute. Someone who studies it can roll Investigation (DC 10) to see through it." },
          { fun: "Machine Hunter", srd: "Favored Enemy: Constructs", kind: "Always on", text: "Clockwork machines and enchanted objects: advantage on Survival checks to track them and Intelligence checks to remember facts about them." },
          { fun: "Mountain Guide", srd: "Natural Explorer: Mountains", kind: "Always on", text: "In the mountains: your group can't get lost, rough ground doesn't slow you down, and your bonus counts double on checks about the mountains." }
        ],
        traits: [["Darkvision", "See in the dark up to 60 ft."], ["Keen Senses", "Elves notice everything (Perception skill)."], ["Fey Ancestry", "Hard to charm; magic can't put you to sleep."], ["Trance", "4 hours of meditation = a full night's sleep."]],
        gear: "Leather coat (armor), longbow + 20 arrows, shortsword, binoculars, 50 ft of rope, 1 Potion of Healing (heals 2d4+2), 10 coins"
      },
      2: {
        hp: 18,
        changes: [
          { fun: "Sharpshooter", srd: "Fighting Style: Archery", text: "+2 to hit with your bow. Your <b>Longbow is now +7</b>." },
          { fun: "Ranger Magic", srd: "Spellcasting", text: "Spell save DC 12, spell attack +4. <b>2 spell slots</b> per day." },
          { fun: "NEW SPELL: Target Lock", srd: "Hunter's Mark, 1st level", text: "Bonus action: mark an enemy within 90 ft. Your attacks deal <b>+1d6</b> damage to it. Concentration, up to 1 hour. If it goes down, move the mark with a bonus action." },
          { fun: "NEW SPELL: Field Patch", srd: "Cure Wounds, 1st level", text: "Touch a friend: they heal <b>1d8+2</b> HP." }
        ],
        tip: "Target Lock first, then fire away. Every arrow does extra damage!"
      },
      3: {
        hp: 25, slots: "3 per day",
        changes: [
          { fun: "Weak Spot", srd: "Colossus Slayer, Hunter", text: "Once per turn, when you hit an enemy that's already hurt, deal <b>+1d8</b> extra damage." },
          { fun: "Sense Danger", srd: "Primeval Awareness", text: "Spend a spell slot: for 1 minute you sense if dragons, fiends, undead, fey, or other strange creatures are within 1 mile." },
          { fun: "Spell slots: 3", srd: "", text: "3 spell slots per day (was 2)." },
          { fun: "NEW SPELL: Smoke Screen", srd: "Fog Cloud, 1st level", text: "Fill a 20-ft-radius area within 120 ft with thick fog. Nobody can see in or out. Concentration, up to 1 hour. Perfect for escapes!" }
        ],
        tip: "Target Lock + Weak Spot + a lucky arrow = huge damage."
      }
    }
  },
  /* ------------------------------------------------------------------ */
  rogue: {
    nick: "The Spy", cls: "Rogue", race: "Halfling", forWho: "maker", difficulty: "Easy to Medium",
    pitch: "Small, sneaky, and full of tricks. You pick locks, tell fibs, and strike from the shadows.",
    names: ["Pip Whistler", "Dot Calloway", "Nico Button"],
    look: "A trench coat two sizes too big, a fedora with a hidden pocket, and lockpicks tucked into your shoelaces.",
    why: ["You were a mail-train courier who saw too much", "You picked the Bureau's own lock, so they hired you", "You've wanted to be a spy since you were tiny (you're still tiny)"],
    abil: { str: 8, dex: 17, con: 13, int: 10, wis: 12, cha: 15 }, saves: ["dex", "int"], hitDie: "d8",
    lv: {
      1: {
        hp: 9, ac: 14, acNote: "leather trench coat", speed: 25, init: 3,
        skills: [["Stealth", 7], ["Deception", 6], ["Sleight of Hand", 5], ["Lockpicking (tools)", 5], ["Persuasion", 4], ["Perception", 3], ["Investigation", 2]],
        attacks: [["Shortsword", 5, "1d6+3", "up close"], ["Shortbow", 5, "1d6+3", "range 80/320 ft"], ["Throwing Dagger (2)", 5, "1d4+3", "thrown 20/60 ft"]],
        canDo: [
          "Strike with your <b>shortsword</b> or <b>shortbow</b> (+5 to hit).",
          "Add <b>Surprise Strike</b> damage when a friend is next to the enemy.",
          "Hide and sneak (Stealth +7!).",
          "Lie, bluff, and wear disguises (Deception +6).",
          "Pick locks and pockets (+5).",
          "Rolled a 1? You're <b>Lucky</b>: roll again!"
        ],
        powers: [
          { fun: "Surprise Strike", srd: "Sneak Attack", kind: "Once per turn", text: "When you hit with your shortsword, bow, or dagger, add <b>+1d6</b> damage if you have advantage OR a friend is next to the enemy." },
          { fun: "Star Skills", srd: "Expertise", kind: "Always on", text: "Your Stealth and Deception bonuses count double (already included)." },
          { fun: "Spy Code", srd: "Thieves' Cant", kind: "Always on", text: "You know secret hand signals and slang that only spies understand." }
        ],
        traits: [["Lucky", "Roll a 1 on the d20 for an attack, check, or save? Roll again and use the new roll."], ["Brave", "Advantage on saves against being scared."], ["Nimble", "You can move through the space of anyone bigger than you."], ["Naturally Stealthy", "You can hide behind someone bigger than you."]],
        gear: "Leather trench coat (armor), shortsword, shortbow + 20 arrows, 2 daggers, lockpicks, fedora with hidden pocket, 1 Potion of Healing (heals 2d4+2), 15 coins"
      },
      2: {
        hp: 15,
        changes: [
          { fun: "Quick Moves", srd: "Cunning Action", text: "Every turn, as a <b>bonus action</b>: Dash (double move), Disengage (escape without getting hit), or Hide." }
        ],
        tip: "Attack, then Hide as a bonus action. Next turn you'll have advantage = Surprise Strike!"
      },
      3: {
        hp: 21,
        changes: [
          { fun: "Surprise Strike gets bigger", srd: "Sneak Attack", text: "Surprise Strike now adds <b>+2d6</b> damage." },
          { fun: "Quick Fingers", srd: "Fast Hands, Thief", text: "Quick Moves can ALSO be: pick a pocket, pick a lock, disarm a trap, or use an object (like throwing a smoke pellet!)." },
          { fun: "Rooftop Runner", srd: "Second-Story Work, Thief", text: "Climbing costs no extra movement, and your running jumps go 3 ft farther." }
        ],
        tip: "Pick a lock AND attack in the same turn."
      }
    }
  },
  /* ------------------------------------------------------------------ */
  cleric: {
    nick: "The Field Medic", cls: "Cleric", race: "Dwarf", forWho: "adult", difficulty: "Tricky (great for an adult)",
    pitch: "You keep everyone standing. Healing magic patches wounds, your shield protects friends, and your hammer reminds villains to behave.",
    names: ["Doc Brannock", "Medic Hilde Stone", "Doc Rook Ironside"],
    look: "A braided beard (or braids), a medic's armband, chain mail, a satchel of bandages, and a sturdy hammer.",
    why: ["You ran a field hospital and never lost a patient", "The Morning Star chose you to heal", "Somebody has to keep these young agents in one piece"],
    abil: { str: 13, dex: 10, con: 16, int: 8, wis: 16, cha: 12 }, saves: ["wis", "cha"], hitDie: "d8",
    lv: {
      1: {
        hp: 12, ac: 18, acNote: "chain mail + shield", speed: 25, init: 0,
        skills: [["Medicine", 5], ["Insight", 5], ["Perception", 5], ["Persuasion", 3]],
        attacks: [["Warhammer", 3, "1d8+1", "up close"], ["Light Crossbow", 2, "1d8", "range 80/320 ft"]],
        canDo: [
          "<b>Heal</b> friends: Quick Patch from far away, Field Surgery by touch.",
          "<b>Bless</b> the team: +1d4 on their attacks and saves.",
          "Blast an enemy with <b>Flare</b> (4d6!).",
          "<b>Sunbeam</b> an enemy from far away (free, every turn).",
          "Whack bad guys with your <b>warhammer</b>.",
          "Notice things and read people (Perception +5, Insight +5)."
        ],
        magic: { dc: 13, atk: 5, slots: "2 per day", note: "Your healing already includes Healer's Touch (+3)." },
        powers: [
          { fun: "Sunbeam", srd: "Sacred Flame, cantrip", kind: "Action · free", text: "An enemy within 60 ft rolls a DEX save or takes <b>1d8</b> radiant damage." },
          { fun: "Good Luck", srd: "Guidance, cantrip", kind: "Action · free", text: "Touch a friend: +1d4 to one ability check in the next minute. Concentration." },
          { fun: "Steady Now", srd: "Spare the Dying, cantrip", kind: "Action · free", text: "Touch a friend at 0 HP: they're stable (no more death saves)." },
          { fun: "Blessing", srd: "Bless, 1st level (always ready)", kind: "Action · slot", text: "Up to 3 friends within 30 ft add <b>+1d4</b> to attacks and saves for 1 minute. Concentration." },
          { fun: "Field Surgery", srd: "Cure Wounds, 1st level (always ready)", kind: "Action · slot", text: "Touch a friend: heal <b>1d8+6</b>." },
          { fun: "Quick Patch", srd: "Healing Word, 1st level", kind: "Bonus action · slot", text: "A friend within 60 ft heals <b>1d4+6</b>." },
          { fun: "Flare", srd: "Guiding Bolt, 1st level", kind: "Action · slot", text: "Spell attack (+5): <b>4d6</b> radiant damage, and the next attack on that enemy has advantage." },
          { fun: "Shield Charm", srd: "Shield of Faith, 1st level", kind: "Bonus action · slot", text: "A friend within 60 ft gets <b>+2 AC</b> for 10 minutes. Concentration." },
          { fun: "Safe Zone", srd: "Sanctuary, 1st level", kind: "Bonus action · slot", text: "Protect a friend within 30 ft: enemies must pass a WIS save to attack them (1 minute, or until the friend attacks)." }
        ],
        traits: [["Healer's Touch", "Disciple of Life: your healing spells heal +3 extra (already included)."], ["Dwarf", "Darkvision 60 ft; advantage on saves vs. poison; heavy armor doesn't slow you."]],
        gear: "Chain mail, shield with a medic's star, warhammer, light crossbow + 20 bolts, healer's kit (10 uses), Morning Star pendant (your magic focus), 1 Potion of Healing (heals 2d4+2), 10 coins"
      },
      2: {
        hp: 21, slots: "3 per day",
        changes: [
          { fun: "Rally!", srd: "Channel Divinity: Preserve Life", text: "Action: heal up to <b>10 HP total</b>, split among friends within 30 ft (nobody above half their max HP). Once per short or long rest." },
          { fun: "Spell slots: 3", srd: "", text: "3 slot spells per day (was 2)." },
          { fun: "NEW SPELL: Halt!", srd: "Command, 1st level", text: "Give a one-word command to a creature within 60 ft (\"Drop!\", \"Flee!\", \"Halt!\", \"Grovel!\"). WIS save or it obeys on its next turn." }
        ],
        tip: "Use Rally! when two friends are hurt at once."
      },
      3: {
        hp: 30, slots: "4 first-level + 2 second-level",
        changes: [
          { fun: "Spell slots: 4 + 2", srd: "", text: "4 first-level slots AND 2 second-level slots per day." },
          { fun: "NEW: Spirit Hammer", srd: "Spiritual Weapon, 2nd level (always ready)", text: "Bonus action: a glowing hammer appears within 60 ft and attacks (+5, <b>1d8+3</b>). Each turn, a bonus action moves it 20 ft and attacks again. Lasts 1 minute. No concentration!" },
          { fun: "NEW: Fresh Air", srd: "Lesser Restoration, 2nd level (always ready)", text: "Touch a friend: cure being blinded, deafened, paralyzed, or poisoned." },
          { fun: "NEW SPELL: Rally Banner", srd: "Aid, 2nd level", text: "Up to 3 friends within 30 ft get <b>+5 max HP and +5 HP</b> for 8 hours. Cast it before the big fight!" },
          { fun: "Healer's Touch", srd: "Disciple of Life", text: "Healing with a 2nd-level slot heals +4 extra instead of +3." }
        ],
        tip: "Before the final fight: Rally Banner on everyone. During: Spirit Hammer every turn."
      }
    }
  }
};
