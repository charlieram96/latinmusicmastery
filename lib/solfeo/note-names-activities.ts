import type {QuizQuestion} from '@/types/modules'

export const noteNameRoutines=[
 {title:['Conoce cada sonido','Meet each sound'],notes:['C4','E4','F4','A4','B4']},
 {title:['Sonidos que suben','Sounds going up'],notes:['C4','D4','E4','F4','G4']},
 {title:['Sonidos que bajan','Sounds going down'],notes:['C5','B4','A4','G4','F4']},
 {title:['Un recorrido diferente','A different journey'],notes:['G4','C4','A4','D4','C5']},
] as const

export function noteNamesQuiz(es:boolean):QuizQuestion[]{
 const entries=es?[
  {text:'¿Cuál de estas ideas describe la música?',choices:['Solo sonidos fuertes.','Solamente palabras escritas.','El arte de organizar sonidos y silencios en el tiempo.'],answer:2,explanation:'La música organiza sonidos y silencios en el tiempo para crear y expresar.'},
  {text:'¿De dónde tomó Guido de Arezzo las sílabas Ut, Re, Mi, Fa, Sol y La?',choices:['Del comienzo de seis frases de un himno.','De los nombres de seis instrumentos.','De los días de la semana.'],answer:0,explanation:'Utilizó el himno Ut queant laxis para ayudar a recordar y entonar los sonidos. Más adelante se difundió Do en lugar de Ut.'},
  {text:'Escucha los tres sonidos en orden. ¿Cuál es el más agudo?',choices:['El primero.','El segundo.','El tercero.','Los tres suenan a la misma altura.'],answer:1,explanation:'El segundo sonido es el más agudo. El primero es el más grave y el tercero queda entre ambos. Cambia la altura del sonido.'},
 ]:[
  {text:'Which idea describes music?',choices:['Only loud sounds.','Only written words.','The art of organizing sounds and silences in time.'],answer:2,explanation:'Music organizes sounds and silences in time to create and express.'},
  {text:'Where did Guido of Arezzo take the syllables Ut, Re, Mi, Fa, Sol and La from?',choices:['The beginnings of six phrases of a hymn.','The names of six instruments.','The days of the week.'],answer:0,explanation:'He used the hymn Ut queant laxis to help singers remember and sing pitches. Do later came into use instead of Ut.'},
  {text:'Listen to the three sounds in order. Which is highest?',choices:['The first.','The second.','The third.','All three have the same pitch.'],answer:1,explanation:'The second sound is highest. The first is lowest and the third is between them. Their pitch changes.'},
 ]
 return entries.map((q,i)=>({id:`note-names-review-v2-${i}`,class_item_id:'local-solfeo-m01-c01-quiz',order_index:i,question:q.text,question_type:i===2?'audio_choice':'multiple_choice',options:{...(i===2?{optionMode:'text' as const}:{}),choices:q.choices.map((text,j)=>({id:String(j),text}))},correct_answer:String(q.answer),explanation:q.explanation,question_es:null,explanation_es:null,options_es:null,audio_url:i===2?'/local-course-assets/solfeo-note-names/three-sounds.wav':null,image_url:null,created_at:null,updated_at:null}))
}
