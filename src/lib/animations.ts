// Animations 3D des exercices (muscles travaillés en rouge).
// Elles viennent du jeu de données « exercises-dataset »
// (https://github.com/hasaneyldrm/exercises-dataset), qui les diffuse avec
// l'accord de leur auteur : © Gym visual — https://gymvisual.com/
// La mention ci-dessous doit rester affichée partout où elles apparaissent.
// Les fichiers sont lus à une version figée du dépôt, pour qu'ils ne changent pas.

export const CREDIT_ANIMATIONS = '© Gym visual — gymvisual.com';
const ANIM_BASE = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/7455efae41b330c265e7cd4b78dfa848e7ce5ebd';

// Nom de l'exercice dans l'app -> identifiant du fichier (en commentaire : le nom anglais).
const ANIMATIONS: Record<string, string> = {
  'Squat barre': '0043-qXTaZnJ', // barbell full squat
  'Presse à cuisses': '0739-10Z2DXU', // sled 45° leg press
  'Hack squat': '0743-Qa55kX1', // sled hack squat
  'Goblet squat': '1760-yn8yg1r', // dumbbell goblet squat
  'Squat haltères': '0413-HsvHqgf', // dumbbell squat
  'Squat sauté': '0514-LIlE5Tn', // jump squat
  'Romanian deadlift': '0085-wQ2c4XD', // barbell romanian deadlift
  'Deadlift': '0032-ila4NZS', // barbell deadlift
  'Leg curl': '0586-17lJ1kr', // lever lying leg curl
  'Romanian deadlift haltères': '1459-rR0LJzx', // dumbbell romanian deadlift
  'Hip thrust au sol': '3013-u0cNiij', // low glute bridge on floor
  'Fentes bulgares': '0410-qx4fgX7', // dumbbell single leg split squat
  'Fentes marchées': '1460-IZVHb27', // walking lunge
  'Fentes bulgares haltères': '0410-qx4fgX7', // dumbbell single leg split squat
  'Fentes arrière haltères': '0381-SSsBDwB', // dumbbell rear lunge
  'Step-up sur banc': '0431-aXtJhlg', // dumbbell step-up
  'Mollets debout machine': '0605-ykUOVze', // lever standing calf raise
  'Mollets à la presse': '1391-ykHcWme', // sled calf press on leg press
  'Mollets debout haltères': '0417-dPmaUaU', // dumbbell standing calf raise
  'Mollets sur une marche': '1490-6HmFgmx', // standing calf raise (on a staircase)
  'Développé couché': '0025-EIeI8Vf', // barbell bench press
  'Développé incliné haltères': '0314-ns0SIbU', // dumbbell incline bench press
  'Développé couché haltères': '0289-SpYC0Kp', // dumbbell bench press
  'Pompes pieds surélevés': '0279-i5cEhka', // decline push-up
  'Développé militaire': '1456-wdRZISl', // barbell standing close grip military press
  'Développé épaules haltères': '0405-znQUdHY', // dumbbell seated shoulder press
  'Arnold press': '2137-Xy4jlWA', // dumbbell arnold press
  'Pompes piquées': '3662-XPUDTt7', // pike-to-cobra push-up
  'Élévations latérales': '0334-DsgkuIt', // dumbbell lateral raise
  'Élévations latérales haltères': '0334-DsgkuIt', // dumbbell lateral raise
  'Face pull poulie': '0203-wqNPGCg', // cable rear delt row (with rope)
  'Oiseau haltères': '0378-8DiFDVA', // dumbbell rear fly
  'Extension triceps poulie': '0201-3ZflifB', // cable pushdown
  'Barre au front': '0060-h8LFzo9', // barbell lying triceps extension skull crusher
  'Extension nuque haltère': '2188-kont8Ut', // dumbbell seated triceps extension
  'Kickback haltère': '0333-W6PxUkg', // dumbbell kickback
  'Pompes diamant': '0283-soIB2rj', // diamond push-up
  'Dips sur banc': '0129-RrLske5', // bench dip (knees bent)
  'Rowing barre': '0027-eZyBC3j', // barbell bent over row
  'Tirage horizontal poulie': '0861-fUBheHs', // cable seated row
  'Rowing haltère': '0292-C0MA9bC', // dumbbell one arm bent-over row
  'Rowing haltère un bras': '0292-C0MA9bC', // dumbbell one arm bent-over row
  'Rowing haltères buste penché': '0293-BJ0Hz5L', // dumbbell bent over row
  'Rowing inversé sous une table': '0499-bZGHsAZ', // inverted row
  'Tirage vertical poulie': '2330-LEprlgG', // cable lat pulldown full range of motion
  'Pull-over haltère': '0375-9XjtHvS', // dumbbell pullover
  'Rowing haltère prise haute': '0377-EKXOMEh', // dumbbell rear delt row_shoulder
  'Tractions négatives': '0652-lBDjFxJ', // pull-up
  'Curl barre EZ': '0447-6TG6x2w', // ez barbell curl
  'Curl poulie': '0868-G08RZcQ', // cable curl
  'Curl haltères': '0294-NbVPDMW', // dumbbell biceps curl
  'Curl marteau': '0313-slDvUAU', // dumbbell hammer curl
  'Tractions supination': '1326-T2mxWqc', // chin-up
  'Relevés de jambes suspendu': '0472-I3tsCnC', // hanging leg raise
  'Crunch poulie': '0175-WW95auq', // cable kneeling crunch
  'Russian twist haltère': '0846-fZFZ704', // weighted russian twist
  'Pompes scapulaires': '3145-pvBMLHA', // push-up plus
  'Leg extension': '0585-my33uHU', // lever leg extension
  'Leg curl assis': '0599-Zg3XY7P', // lever seated leg curl
  'Squat Smith machine': '0770-jFtipLl', // smith squat
  'Romanian deadlift Smith machine': '0752-UfePqpx', // smith deadlift
  'Abducteurs machine': '0597-CHpahtl', // lever seated hip abduction
  'Adducteurs machine': '0598-oHsrypV', // lever seated hip adduction
  'Mollets assis machine': '0594-bOOdeyc', // lever seated calf raise
  'Hyperextensions': '0489-zhMwOwE', // hyperextension
  'Chest press machine': '0576-DOoWcnA', // lever chest press
  'Développé incliné machine': '1299-jHAnWmT', // lever incline chest press
  'Développé couché Smith machine': '0748-trqKQv2', // smith bench press
  'Pec deck': '0596-v3xmPAR', // lever seated fly
  'Écarté poulie vis-à-vis': '0155-0CXGHya', // cable cross-over variation
  'Shoulder press machine': '2318-dNFYIU1', // lever shoulder press v. 3
  'Élévations latérales poulie': '0178-goJ6ezq', // cable lateral raise
  'Reverse pec deck': '0602-myfUsKf', // lever seated reverse fly
  'Dips machine': '1451-BRImeP8', // lever seated dip
  'Extension triceps machine': '0607-Ser9eQp', // lever triceps extension
  'Rowing machine': '1350-7I6LNUG', // lever seated row
  'High row machine': '0581-nZZZy9m', // lever high row
  'Tirage vertical prise serrée': '0198-RVwzP10', // cable pulldown
  'Pullover poulie': '0238-x69MAlq', // cable straight arm pulldown
  'Curl machine': '0592-b6hQYMb', // lever preacher curl
  'Curl pupitre machine': '0592-b6hQYMb', // lever preacher curl
  'Crunch machine': '1452-Wgaz7pm', // lever seated crunch
  'Rowing T-bar': '0606-aaXr7ld', // lever t bar row
  'Rowing poulie un bras': '0214-vpp9Ku2', // cable seated one arm alternate row
  'Rowing incliné haltères': '0327-7vG5o25', // dumbbell incline row
  'Rowing barre supination': '0118-SzX3uzM', // barbell reverse grip bent over row
  'Rowing debout prise large (Pendlay)': '3017-r0z6xzQ', // barbell pendlay row
  'Tirage vertical prise large': '0150-eYnzaCm', // cable bar lateral pulldown
  'Tirage vertical triangle': '2616-4c9BhzB', // cable lateral pulldown with v-bar
  'Tirage vertical supination': '0245-xBYcQHj', // cable underhand pulldown
  'Tirage vertical un bras': '3563-U5INZY6', // cable one arm pulldown
  'Tirage horizontal poulie haute': '0213-pwt0pnM', // cable seated high row (v-bar)
  'Tractions lestées': '0841-HMzLjXx', // weighted pull-up
  'Chin-up': '1326-T2mxWqc', // chin-up
  'Rowing inversé': '0499-bZGHsAZ', // inverted row
  'Pull-over haltère bras tendus': '0433-i8BdLTK', // dumbbell straight arm pullover
  'Shrug barre': '0095-dG7tG5y', // barbell shrug
  'Shrug haltères': '0406-NJzBsGJ', // dumbbell shrug
  'Rack pull': '0074-za9Ni4z', // barbell rack pull
  'Curl barre': '0031-25GPyDY', // barbell curl
  'Curl incliné haltères': '0318-ae9UoXQ', // dumbbell incline curl
  'Curl concentré': '0297-gvsWLQw', // dumbbell concentration curl
  'Curl pupitre barre EZ': '0070-qOgPVf6', // barbell preacher curl
  'Curl marteau corde': '0165-HPlPoQA', // cable hammer curl (with rope)
  'Curl poulie haute': '1636-wDUqY2u', // cable overhead curl
  'Curl araignée': '1628-2kattbR', // ez barbell spider curl
  'Curl Zottman': '0439-kXaIn5A', // dumbbell zottman curl
  'Curl inversé barre': '0080-xNrS20v', // barbell reverse curl
  'Curl poignets': '0126-82LxxkW', // barbell wrist curl
  'Farmer walk': '2133-qPEzJjA', // farmers walk
  'Développé incliné barre': '0047-3TZduzM', // barbell incline bench press
  'Développé décliné barre': '0033-GrO65fd', // barbell decline bench press
  'Développé décliné haltères': '0301-DwhEmmE', // dumbbell decline bench press
  'Écarté couché haltères': '0308-yz9nUhF', // dumbbell fly
  'Écarté incliné haltères': '0319-ESOd5Pl', // dumbbell incline fly
  'Écarté poulie basse': '0179-FVmZVhk', // cable low fly
  'Écarté poulie couché': '0185-lJJ7Yq8', // cable lying fly
  'Développé couché poulie': '0151-7xI5MXA', // cable bench press
  'Dips pectoraux': '0251-9WTm7dq', // chest dip
  'Dips lestés': '1755-bZq4bwK', // weighted tricep dips
  'Pompes inclinées': '0493-B1EVP9F', // incline push-up
  'Pompes serrées': '0259-x6KpKpq', // close-grip push-up
  'Développé épaules assis haltères': '0405-znQUdHY', // dumbbell seated shoulder press
  'Développé épaules Smith machine': '0766-903mzG8', // smith shoulder press
  'Développé épaules poulie': '0219-PzQanLE', // cable shoulder press
  'Élévations frontales': '0310-3eGE2JC', // dumbbell front raise
  'Rowing menton': '0120-UDlhcO8', // barbell upright row
  'Oiseau assis': '2292-mu5Guxt', // dumbbell rear delt raise
  'Oiseau poulie': '0225-P5p0j8B', // cable standing cross-over high reverse fly
  'Élévations latérales un bras poulie': '0192-wEulIzp', // cable one arm lateral raise
  'Extension triceps corde': '0200-dU605di', // cable pushdown (with rope attachment)
  'Extension triceps barre': '0201-3ZflifB', // cable pushdown
  'Extension triceps prise inversée': '0207-VjYliFZ', // cable reverse-grip pushdown
  'Extension triceps au-dessus de la tête poulie': '0194-2IxROQ1', // cable overhead triceps extension (rope attachment)
  'Extension triceps un bras poulie': '1723-qRZ5S1N', // cable one arm tricep pushdown
  'Développé couché prise serrée': '0030-J6Dx1Mu', // barbell close-grip bench press
  'Barre au front haltères': '0351-mpKZGWz', // dumbbell lying triceps extension
  'Squat avant': '0042-zG0zs85', // barbell front squat
  'Box squat': '0026-W9pFVv1', // barbell bench squat
  'Soulevé de terre sumo': '0117-KgI0tqW', // barbell sumo deadlift
  'Good morning barre': '0044-XlZ4lAC', // barbell good morning
  'Romanian deadlift jambes tendues haltères': '0432-5eLRITT', // dumbbell stiff leg deadlift
  'Fentes barre': '0054-t8iSghb', // barbell lunge
  'Fentes avant haltères': '0336-RRWFUcw', // dumbbell lunge
  'Split squat haltères': '2368-9E25EOx', // split squats
  'Step-up haltères': '0431-aXtJhlg', // dumbbell step-up
  'Pont fessier barre': '1409-qKBpF7I', // barbell glute bridge
  'Pont fessier une jambe': '3645-rmEukuS', // single leg bridge with outstretched leg
  'Kickback fessier poulie': '0860-HEJ6DIX', // cable kickback
  'Leg curl allongé': '0586-17lJ1kr', // lever lying leg curl
  'Glute ham raise': '3193-Vvwjz6N', // glute-ham raise
  'Mollets debout barre': '1372-8ozhUIZ', // barbell standing calf raise
  'Mollets âne': '0284-u5ESqzH', // donkey calf raise
  'Crunch': '0274-TFqbd8t', // crunch floor
  'Crunch inversé': '0872-nCU1Ekp', // reverse crunch
  'Crunch oblique': '0635-QUDd8WS', // oblique crunches floor
  'Crunch poulie à genoux': '0175-WW95auq', // cable kneeling crunch
  'Roue abdominale': '0857-NAgVB3t', // wheel rollerout
  'Relevés de genoux aux barres parallèles': '2963-weoDEpH', // captains chair straight leg raise
  'Gainage latéral': '0705-RKjH6Lt', // side bridge v. 2
  'Dead bug': '0276-iny3m5y', // dead bug
  'Crunch vélo': '0003-1ZFqTDN', // air bike
  'Bûcheron à la poulie': '0862-fhZQPlV', // cable twist (up-down)
  'Flexions latérales haltère': '0407-IpONWYv', // dumbbell side bend
  'Thruster': '3305-f7Y9eDZ', // barbell thruster
  'Power clean': '0648-SiWCcTN', // power clean
  'Clean and jerk': '0028-SGY8Zui', // barbell clean and press
  'Front squat': '0042-zG0zs85', // barbell front squat
  'Overhead squat': '0069-gfk9kD4', // barbell overhead squat
  'Kettlebell swing': '0549-UHJlbu3', // kettlebell swing
  'Dumbbell snatch': '3888-6pTkI99', // dumbbell one arm snatch
  'Pull-up': '0652-lBDjFxJ', // pull-up
  'Chest-to-bar pull-up': '0652-lBDjFxJ', // pull-up
  'Muscle-up': '0631-yJUHKTn', // muscle up
  'Toes-to-bar': '0472-I3tsCnC', // hanging leg raise
  'Double-under': '2612-e1e76I2', // jump rope
  'Handstand push-up': '0471-rQxwMxO', // handstand push-up
  'Push-up': '0662-I4hDWkc', // push-up
  'Burpee': '1160-dK9394r', // burpee
  'Sit-up': '0735-Bn6TXyO', // sit-up v. 2
  'Walking lunge': '1460-IZVHb27', // walking lunge
  'Mountain climber': '0630-RJgzwny', // mountain climber
  'Handstand hold': '3302-XooAdhl', // handstand
  'Pistol squat': '1759-nqs5HGV', // single leg squat (pistol) male
  // À la maison
  'Fentes avant': '3470-kMzUs9Y',
  'Fentes sautées': '3582-PM1PZjg',
  'Squat révérence': '3769-gUjqdei',
  'Split squat': '2368-9E25EOx',
  'Sissy squat': '1489-xdYPUtE',
  'Pont fessier marché': '3561-GibBPPg',
  'Pont fessier pieds surélevés': '3523-aWedzZX',
  'Nordic curl': '0696-E4PwJqI',
  'Mollets une jambe': '1387-0jp9Rlz',
  'Skater hops': '3361-zfNHMN9',
  'Abduction couché sur le côté': '0710-7WaDzyL',
  'Pompes archer': '3294-A9qxk2F',
  'Pompes hindoues': '3217-epOSYUZ',
  'Pompes sur les genoux': '3211-ZOuKWir',
  'Pompes larges': '1311-JmMVpR3',
  'Pompes claquées': '1273-wigSg76',
  'Dips au sol': '0815-7aVz15j',
  'Extension triceps au sol': '1771-s0HKO2I',
  'Rowing serviette': '3165-uTv34oq',
  'Rowing un bras serviette': '1773-bKWbrTA',
  'Rowing inversé jambes fléchies': '2300-VPPtusI',
  'Curl sac à dos': '0294-NbVPDMW',
  'Curl contre la jambe': '1770-sJFIDIp',
  'Élévations latérales bouteilles': '0334-DsgkuIt',
  'Bear crawl': '3360-0Yz8WdV',
  'Planche épaules touchées': '3239-h1ezqSu',
  'Relevés de jambes au sol': '0865-9IxJdtC',
  'Flutter kicks': '0459-UVo2Qs2',
  'Russian twist': '0687-XVDdcoj',
  'Planche avec rotation': '0464-CosupLu',
};

// Animation (GIF) et vignette fixe (JPG) d'un exercice, si elle existe.
export function animationExercice(nom: string): { gif: string; vignette: string } | null {
  const id = ANIMATIONS[nom];
  return id ? { gif: `${ANIM_BASE}/videos/${id}.gif`, vignette: `${ANIM_BASE}/images/${id}.jpg` } : null;
}

// Toutes les adresses, pour que la web app les garde hors ligne.
export const TOUTES_ANIMATIONS = Object.values(ANIMATIONS).flatMap((id) => [
  `${ANIM_BASE}/videos/${id}.gif`,
  `${ANIM_BASE}/images/${id}.jpg`,
]);
