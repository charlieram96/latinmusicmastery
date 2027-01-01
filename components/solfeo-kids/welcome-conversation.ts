export const storyScenes={
 welcome:'go',ink:'create',tangle:null,star:null,bell:null,drum:null,
 quiet:null,beats:null,sing:null,conduct:null,paper:null,book:null,door:'enter'
} as const
export type WelcomeLine={scene:keyof typeof storyScenes;speaker:'corcheita'|'owl';chapter:number;es:string;en:string}
export const welcomeChapters=[['Soy Corcheíta','I’m Corcheita'],['Un sonido despierta','A sound wakes up'],['El silencio también participa','Silence joins in'],['¡Eso es música!','That is music!'],['Del sonido al papel','From sound to paper']]
export const welcomeConversation:WelcomeLine[]=[
 {scene:'welcome',speaker:'corcheita',chapter:0,es:'¡Bienvenido a tu curso de Solfeo Aplicado! Soy Corcheíta. Juntos aprenderemos a escuchar, leer, escribir y cantar música, paso a paso.',en:'Welcome to your Applied Solfege course! I’m Corcheita. Together we’ll learn to listen, read, write and sing music, step by step.'},
 {scene:'ink',speaker:'corcheita',chapter:0,es:'Quiero escribir una canción… ¡Uy! Las notas, los silencios y los tiempos se me han enredado. Voy a intentarlo otra vez.',en:'I want to write a song… Oops! My notes, rests and timing are all tangled. Let me try again.'},
 {scene:'tangle',speaker:'corcheita',chapter:0,es:'Todavía no sé cómo ordenarlos… Lechuza, ¿me ayudas?',en:'I still don’t know how to arrange them… Owl, can you help me?'},
 {scene:'star',speaker:'owl',chapter:0,es:'Claro, Corcheíta. No pasa nada: se aprende paso a paso. Antes de entrar, descubramos juntas cómo empieza la música.',en:'Of course, Corcheita. It’s okay: we learn step by step. Before we go inside, let’s discover how music begins.'},
 {scene:'bell',speaker:'corcheita',chapter:1,es:'Una mañana escuché una campanita: ¡tin! Le contesté con mi voz. ¿Así podemos empezar?',en:'One morning I heard a little bell: ding! I answered with my voice. Can we start like that?'},
 {scene:'drum',speaker:'owl',chapter:1,es:'¡Sí! Podemos hacer sonidos cantando, dando palmas o tocando instrumentos. Escuchar es nuestro primer descubrimiento.',en:'Yes! We can make sounds by singing, clapping or playing instruments. Listening is our first discovery.'},
 {scene:'quiet',speaker:'corcheita',chapter:2,es:'Después de cantar, hice una pausa. ¿La música se terminó cuando dejé de cantar?',en:'After singing, I paused. Did the music end when I stopped singing?'},
 {scene:'beats',speaker:'owl',chapter:2,es:'No necesariamente. El silencio también tiene su lugar. Podemos organizar sonido, sonido, silencio… ¡y otro sonido!',en:'Not necessarily. Silence has its place too. We can arrange sound, sound, silence… and another sound!'},
 {scene:'sing',speaker:'corcheita',chapter:3,es:'¡Ya entiendo! Puedo elegir los sonidos, cuánto duran y cuándo descansar. Así puedo crear una pequeña melodía.',en:'I understand! I can choose sounds, how long they last and when to rest. That way I can create a little melody.'},
 {scene:'conduct',speaker:'owl',chapter:3,es:'¡Eso es música! Organizamos sonidos y silencios en el tiempo para crear y expresar lo que sentimos.',en:'That is music! We organise sounds and silences in time to create and express how we feel.'},
 {scene:'paper',speaker:'corcheita',chapter:4,es:'Y si quiero compartir mi melodía, ¿cómo puedo guardarla en el papel?',en:'And if I want to share my melody, how can I keep it on paper?'},
 {scene:'book',speaker:'owl',chapter:4,es:'Con signos musicales: eso es la notación. Con el solfeo aprenderás a leer y cantar las notas siguiendo su ritmo. ¡Aprendamos juntas!',en:'With musical symbols: that is notation. Through solfege you’ll learn to read and sing notes in rhythm. Let’s learn together!'},
 {scene:'door',speaker:'corcheita',chapter:4,es:'¡Ya conoces nuestra pequeña historia! Toca la puerta, pulsa Entrar al curso o lleva a la lechuza hasta la puerta. ¡Vamos a nuestra primera lección!',en:'Now you know our little story! Tap the door, press Enter the course or take Owl to the door. Let’s go to our first lesson!'},
]
/** A relaxed reading pace, with a minimum pause for even the shortest reply. */
export const welcomeLineDuration=(text:string)=>Math.max(6500,Math.ceil(text.trim().split(/\s+/).length/2.4*1000)+1800)
