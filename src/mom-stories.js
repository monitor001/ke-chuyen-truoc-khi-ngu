// Mục "Truyện mẹ đọc cho bé" — thư viện truyện cổ tích Việt Nam & thế giới.
// Nội dung chỉ có chữ: không minh họa, không file âm thanh, không gọi TTS.

import { BEDTIME_STORIES } from './stories.js';
import { FULL_STORIES } from './full-stories.js';

const COMMON = {
  duration: 'Mẹ đọc cho bé',
  emoji: '📖',
  category: 'mom',
  categoryLabel: 'Truyện mẹ đọc cho bé',
  textOnly: true,
  noImage: true,
  noAudio: true,
  goodnight: 'Chúc bé ngủ ngon và có những giấc mơ thật đẹp!',
};

const APP_FOLKTALES = BEDTIME_STORIES
  .filter((story) => story.category === 'folktale')
  .map((story) => ({
    ...COMMON,
    id: `me-${story.id}`,
    title: story.title,
    subtitle: story.subtitle,
    origin: 'Việt Nam',
    originGroup: 'vietnam',
    source: 'Truyện cổ dân gian Việt Nam',
    kind: 'Cổ tích Việt Nam',
    age: story.age,
    summary: story.summary,
    pages: story.pages,
    whisper: story.whisper,
    goodnight: story.goodnight,
  }));

function vn(id, title, kind, age, summary, pages, whisper) {
  return {
    ...COMMON,
    id: `me-${id}`,
    title,
    subtitle: `${kind} · Việt Nam`,
    origin: 'Việt Nam',
    originGroup: 'vietnam',
    source: 'Truyện cổ dân gian Việt Nam',
    kind,
    age,
    summary,
    pages,
    whisper,
  };
}

function world(id, title, origin, source, kind, age, summary, pages, whisper) {
  return {
    ...COMMON,
    id: `me-${id}`,
    title,
    subtitle: `${kind} · ${origin}`,
    origin,
    originGroup: 'world',
    source,
    kind,
    age,
    summary,
    pages,
    whisper,
  };
}

const VN_NEW = [
  vn('tam-cam', 'Tấm Cám', 'Cổ tích thần kỳ', '6–10 tuổi',
    'Cô Tấm hiền lành bị mẹ kế và Cám hãm hại, cuối cùng được Bụt giúp đỡ và sống hạnh phúc.',
    [
      'Tấm mồ côi mẹ từ nhỏ, phải sống cùng dì ghẻ và cô em Cám. Ngày ngày Tấm làm lụng vất vả, còn Cám được nuông chiều. Một lần Tấm bị Cám lừa lấy mất giỏ tép, Tấm ngồi khóc bên đường thì được Bụt hiện lên an ủi.',
      'Bụt cho Tấm một con cá bống làm bạn, rồi ban cho Tấm quần áo đẹp để đi hội. Nhờ đôi hài thêu, Tấm được nhà vua để ý và trở thành hoàng hậu. Dì ghẻ và Cám ghen tức, tìm cách hại Tấm hết lần này đến lần khác.',
      'Tấm hóa thành chim vàng anh, cây xoan đào rồi quả thị để trở về với cuộc sống. Cuối cùng điều thiện được đền đáp, còn những kẻ độc ác phải nhận bài học. Câu chuyện nhắc bé hãy sống hiền lành và biết đấu tranh với cái xấu.',
    ],
    'Mẹ hỏi bé: Khi bị đối xử không công bằng, mình nên làm gì?'),

  vn('thach-sanh', 'Thạch Sanh', 'Cổ tích thần kỳ', '6–10 tuổi',
    'Chàng Thạch Sanh nghèo nhưng dũng cảm, trải qua nhiều thử thách và cuối cùng được công nhận.',
    [
      'Thạch Sanh mồ côi cha mẹ, sống một mình dưới gốc đa và được thần dạy võ. Anh kết nghĩa anh em với Lý Thông, nhưng Lý Thông xảo quyệt nhiều lần lừa Thạch Sanh đi vào chỗ nguy hiểm.',
      'Thạch Sanh giết chằn tinh, bắn đại bàng cứu công chúa nhưng đều bị Lý Thông cướp công. Khi bị vu oan và giam lại, chàng dùng cây đàn thần khiến mọi người hiểu ra sự thật.',
      'Nhà vua nhận ra lòng tốt của Thạch Sanh, trị tội Lý Thông và gả công chúa cho chàng. Tiếng đàn của Thạch Sanh còn làm quân giặc phải rút lui. Câu chuyện ca ngợi sự thật thà, dũng cảm và lòng nhân hậu.',
    ],
    'Mẹ hỏi bé: Thạch Sanh đã dũng cảm như thế nào?'),

  vn('tich-chu', 'Cậu bé Tích Chu', 'Cổ tích sinh hoạt', '4–8 tuổi',
    'Cậu bé ham chơi hiểu ra tình yêu của bà và học cách yêu thương khi còn có thể.',
    [
      'Tích Chu sống với bà trong ngôi nhà nhỏ. Bà thương cháu hết mực, còn Tích Chu mải chơi với bạn nên ít khi ở bên bà. Một hôm bà bị ốm nặng, khát nước mà Tích Chu vẫn chưa về.',
      'Bà hóa thành chim bay đi tìm nước. Tích Chu trở về, chỉ còn nghe tiếng chim gọi. Cậu bé ân hận, chạy theo chim qua rừng núi để xin nước suối tiên cứu bà.',
      'Chim dặn Tích Chu gọi “bà ơi” ba lần. Khi cậu gọi, bà hiện ra, ôm cháu vào lòng. Từ đó Tích Chu ngoan ngoãn, biết giúp bà và luôn nhớ rằng yêu thương phải được nói ra khi còn có thể.',
    ],
    'Mẹ hỏi bé: Tối nay bé muốn nói lời yêu thương với ai?'),

  vn('chang-ngoc-hoc-khon', 'Chàng Ngốc học khôn', 'Cổ tích sinh hoạt', '5–9 tuổi',
    'Chàng Ngốc đi học những điều hay nhưng học chưa đến nơi, mang lại nhiều tiếng cười và bài học.',
    [
      'Mẹ cho chàng Ngốc ít tiền và bảo ra chợ học lấy cái khôn. Chàng đi khắp nơi, nghe ai nói câu gì lạ cũng ghi nhớ, nhưng không hiểu khi nào nên dùng câu ấy.',
      'Về nhà, chàng mang những câu học được ra nói với mẹ và hàng xóm, khiến mọi người vừa buồn cười vừa lắc đầu. Chàng nhận ra chỉ học thuộc lời nói mà không hiểu việc mình làm thì chưa phải là khôn.',
      'Từ đó chàng chịu khó quan sát, hỏi kỹ và làm thật thà từng việc nhỏ. Dần dần chàng trở nên đáng tin cậy. Câu chuyện nhắc bé rằng khôn ngoan đến từ hiểu biết và lòng tốt, không phải từ việc bắt chước người khác.',
    ],
    'Mẹ hỏi bé: Con học được điều gì từ chàng Ngốc?'),

  vn('su-tich-trau-cau', 'Sự tích trầu cau', 'Sự tích', '5–9 tuổi',
    'Truyện giải thích vì sao người Việt têm trầu cau, gắn với tình cảm anh em và vợ chồng.',
    [
      'Ngày xưa có hai anh em sinh đôi giống nhau như đúc, được cha gửi đến học một thầy đồ. Thầy yêu quý hai anh em và gả con gái cho người anh. Người em thấy mình ở riêng một mình nên buồn bã, bỏ đi.',
      'Người em đi mãi đến bờ sông rồi hóa thành tảng đá. Người anh thương em, chạy theo và hóa thành cây cau bên cạnh. Người vợ tìm chồng, đến nơi thì hóa thành dây trầu quấn quanh cây cau.',
      'Vua biết chuyện cảm động, cho người dân trồng trầu cau và têm thành miếng trầu đỏ thắm. Từ đó, miếng trầu cau trở thành biểu tượng của tình nghĩa anh em, vợ chồng và lòng hiếu khách của người Việt.',
    ],
    'Mẹ hỏi bé: Miếng trầu cau nhắc chúng ta điều gì?'),

  vn('su-tich-ho-guom', 'Sự tích Hồ Gươm', 'Truyền thuyết', '6–10 tuổi',
    'Lê Lợi nhận gươm thần đánh giặc, khi thái bình lại trả gươm cho Rùa Vàng.',
    [
      'Giặc Minh xâm lược, nhân dân ta khổ cực. Lê Lợi dấy binh khởi nghĩa ở Lam Sơn. Một lần, người đánh cá kéo lên lưỡi gươm lạ, còn Lê Lợi nhặt được chuôi gươm; lắp vào thì thành thanh gươm thần sáng ngời.',
      'Có gươm thần, nghĩa quân Lê Lợi đánh đâu thắng đó. Đuổi xong giặc Minh, đất nước trở lại thái bình. Vua Lê Lợi dạo thuyền trên hồ thì Rùa Vàng nổi lên xin lại thanh gươm.',
      'Vua kính cẩn trao gươm cho Rùa Vàng rồi gươm biến mất. Từ đó hồ được gọi là Hồ Gươm hay Hồ Hoàn Kiếm, nhắc mọi người nhớ lòng yêu nước và tinh thần chính nghĩa.',
    ],
    'Mẹ hỏi bé: Hồ Gươm còn có tên nào khác?'),

  vn('thanh-giong', 'Thánh Gióng', 'Truyền thuyết', '6–10 tuổi',
    'Cậu bé làng Gióng lớn nhanh như thổi, cưỡi ngựa sắt phá tan giặc Ân.',
    [
      'Ở làng Gióng có một cậu bé lên ba vẫn chưa biết nói, biết cười. Khi sứ giả đi tìm người tài đánh giặc, cậu bỗng cất tiếng xin mẹ gọi sứ giả vào và nói: “Ông hãy về tâu vua rèn cho ta một con ngựa sắt, một roi sắt và một áo giáp sắt.”',
      'Từ hôm đó, Gióng ăn rất khỏe và lớn nhanh như thổi. Dân làng mang cơm gạo đến cho cậu. Khi giặc đến, cậu vươn vai thành tráng sĩ, mặc giáp, cầm roi, cưỡi ngựa sắt xông ra trận.',
      'Gióng đánh tan giặc, roi sắt gãy thì nhổ tre bên đường quét sạch quân thù. Thắng trận, Người cưỡi ngựa bay lên trời. Dân làng lập đền thờ và mãi nhớ công ơn người anh hùng nhỏ tuổi.',
    ],
    'Mẹ hỏi bé: Thánh Gióng đã bảo vệ đất nước như thế nào?'),

  vn('son-tinh-thuy-tinh', 'Sơn Tinh Thủy Tinh', 'Truyền thuyết', '6–10 tuổi',
    'Vua Hùng kén rể, Sơn Tinh và Thủy Tinh tranh tài; câu chuyện giải thích hiện tượng lũ lụt.',
    [
      'Vua Hùng có con gái Mị Nương xinh đẹp, muốn kén chồng. Sơn Tinh là thần núi, Thủy Tinh là thần nước đều tài giỏi và cùng đến cầu hôn. Vua ra điều kiện: ai mang lễ vật đến trước sẽ được cưới công chúa.',
      'Sơn Tinh đến trước, rước Mị Nương về núi. Thủy Tinh đến sau, tức giận dâng nước biển lên cao, đánh vào núi. Nước dâng đến đâu, Sơn Tinh lại làm núi cao lên đến đó.',
      'Cuộc chiến kéo dài nhiều ngày, Thủy Tinh đuối sức rút quân nhưng năm nào cũng dâng nước trả thù. Câu chuyện nhắc bé về tinh thần chống lũ, bảo vệ làng quê và sức mạnh của sự đoàn kết.',
    ],
    'Mẹ hỏi bé: Vì sao năm nào Thủy Tinh cũng dâng nước?'),

  vn('con-rong-chau-tien', 'Con Rồng cháu Tiên', 'Truyền thuyết', '5–9 tuổi',
    'Lạc Long Quân và Âu Cơ sinh ra trăm con, mở đầu cho dân tộc Việt Nam.',
    [
      'Lạc Long Quân là con Rồng, sống dưới biển, có sức mạnh trừ yêu quái giúp dân. Âu Cơ là nàng tiên trên núi, xinh đẹp và hiền hậu. Hai người gặp nhau, yêu nhau và cùng về sống ở cung điện.',
      'Âu Cơ sinh ra một bọc trăm trứng, nở thành một trăm người con khỏe mạnh. Lạc Long Quân quen sống dưới nước, Âu Cơ quen sống trên núi, nên hai người bàn nhau chia đôi: năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi.',
      'Người con trưởng theo Âu Cơ được tôn làm vua, mở đầu các triều đại Hùng Vương. Từ đó, người Việt tự hào gọi nhau là “con Rồng cháu Tiên”, nhắc nhớ mình có chung một nguồn cội.',
    ],
    'Mẹ hỏi bé: Người Việt mình thường tự gọi mình là gì?'),

  vn('chu-dong-tu', 'Chử Đồng Tử', 'Cổ tích thần kỳ', '6–10 tuổi',
    'Chàng trai nghèo hiếu thảo được Tiên Dung yêu thương, cùng nhau học phép lạ và bay về trời.',
    [
      'Chử Đồng Tử sống với cha trong túp lều nghèo bên sông. Cha mất, chàng thương cha nên chỉ để lại chiếc khố cho cha mặc, còn mình ở trần. Một hôm chàng xuống sông tắm thì thấy thuyền của công chúa Tiên Dung đi qua.',
      'Tiên Dung nghe chuyện cảm động trước tấm lòng hiếu thảo của chàng. Nàng đem lòng yêu và xin vua cha cho kết duyên cùng Chử Đồng Tử. Hai vợ chồng rời cung, đi khắp nơi học nghề và giúp dân.',
      'Một hôm, Chử Đồng Tử gặp một ông lão dạy phép lạ. Hai vợ chồng học được phép bay, bèn cùng nhau bay về trời. Câu chuyện ca ngợi lòng hiếu thảo và tình yêu chân thành, không phân biệt giàu nghèo.',
    ],
    'Mẹ hỏi bé: Vì sao Tiên Dung yêu Chử Đồng Tử?'),

  vn('mi-chau-trong-thuy', 'Mị Châu – Trọng Thủy', 'Truyền thuyết', '7–11 tuổi',
    'Câu chuyện về nỏ thần, mối tình Mị Châu – Trọng Thủy và bài học giữ gìn bí mật đất nước.',
    [
      'An Dương Vương xây thành Cổ Loa nhưng xây mãi không xong. Thần Kim Quy giúp vua xây thành và cho một chiếc nỏ thần bắn một phát ra trăm mũi tên. Nhờ nỏ thần, nước Âu Lạc được yên ổn.',
      'Vua Triệu Đà cho con trai là Trọng Thủy sang cầu hôn Mị Châu, con gái An Dương Vương. Trọng Thủy được ở trong thành, lén tìm hiểu bí mật chiếc nỏ và đánh tráo lẫy nỏ. Sau đó hắn xin về nước, hẹn Mị Châu bằng dấu lông ngỗng nếu có chuyện.',
      'Triệu Đà đem quân sang đánh, nỏ thần không còn linh nghiệm. An Dương Vương chạy về phía biển, Mị Châu thả lông ngỗng chỉ đường khiến cha bị giặc đuổi kịp. Câu chuyện nhắc chúng ta phải cảnh giác, giữ gìn bí mật và đặt lợi ích đất nước lên trên hết.',
    ],
    'Mẹ hỏi bé: Vì sao không nên kể bí mật quan trọng cho người lạ?'),

  vn('tu-thuc-gap-tien', 'Từ Thức gặp tiên', 'Cổ tích thần kỳ', '6–10 tuổi',
    'Chàng Từ Thức lạc vào cõi tiên, sống một thời hạnh phúc rồi trở về với bài học về hiện tại.',
    [
      'Từ Thức làm quan nhưng thấy nhiều chuyện bất công nên chán nản, xin từ chức. Trên đường về, chàng gặp một cô gái bị lạc và giúp cô tìm đường. Cô gái cảm ơn rồi mời chàng theo mình.',
      'Chàng đi theo cô gái vào một vùng núi đẹp như mơ, gặp các nàng tiên. Từ Thức được kết duyên cùng một nàng tiên và sống những ngày thật yên vui. Nhưng chàng vẫn nhớ quê hương, xin trở về thăm nhà.',
      'Khi về, chàng thấy làng mạc đã đổi thay, người thân không còn. Chàng nhận ra thời gian ở cõi tiên khác với trần gian. Từ đó chàng trân trọng từng ngày được sống và yêu thương những người bên cạnh.',
    ],
    'Mẹ hỏi bé: Nếu được sống ở cõi tiên, con có muốn về nhà không?'),

  vn('su-tich-da-trang', 'Sự tích Dã Tràng', 'Sự tích', '5–9 tuổi',
    'Chú Dã Tràng xe cát biển Đông ngày ngày nhớ thương, nhắc bài học yêu thương khi còn bên nhau.',
    [
      'Ngày xưa có chàng Dã Tràng hiền lành nhưng mải chơi, thường để vợ ở nhà một mình. Một hôm vợ chàng lâm bệnh nặng rồi qua đời. Dã Tràng vô cùng ân hận vì đã không ở bên vợ những ngày cuối.',
      'Chàng ra bờ biển, ngày ngày xe cát đắp thành con đường để mong vợ trở về. Ông Tiên thấy vậy hóa thành chim nhắc: “Dã Tràng xe cát biển Đông, nhọc lòng mà chẳng nên công cán gì.”',
      'Dã Tràng hiểu rằng điều đã mất không thể trở lại, nhưng bài học thì còn mãi. Câu chuyện nhắc bé hãy yêu thương, quan tâm người thân khi họ còn ở bên mình, đừng để phải hối tiếc về sau.',
    ],
    'Mẹ hỏi bé: Con muốn làm điều gì tốt cho người thân ngay hôm nay?'),

  vn('su-tich-chim-quoc', 'Sự tích chim quốc', 'Sự tích loài vật', '5–9 tuổi',
    'Tiếng chim quốc nhắc nhở tình cảm anh em ruột thịt và lòng bao dung.',
    [
      'Ngày xưa có hai anh em ruột rất thương nhau. Khi lớn lên, người anh lấy vợ và dần nghe lời vợ, xa cách em trai. Người em buồn lắm nhưng vẫn luôn nhớ tình anh em.',
      'Một hiểu lầm khiến người anh trách mắng em. Người em không oán giận, chỉ lặng lẽ bỏ đi. Ít lâu sau người anh biết mình đã sai, đi tìm em khắp nơi nhưng không gặp.',
      'Người em hóa thành chim quốc, đêm đêm kêu “quốc quốc” như gọi anh. Tiếng chim nhắc chúng ta giữ gìn tình cảm gia đình, biết lắng nghe và tha thứ cho nhau.',
    ],
    'Mẹ hỏi bé: Anh chị em trong nhà nên cư xử với nhau thế nào?'),

  vn('su-tich-chim-tu-hu', 'Sự tích chim tu hú', 'Sự tích loài vật', '5–9 tuổi',
    'Tiếng tu hú mùa hè nhắc bài học hiếu thảo và nhớ ơn cha mẹ.',
    [
      'Ngày xưa có một người con ham chơi, thường bỏ mặc mẹ ở nhà. Mẹ ngày ngày làm lụng nuôi con, đến khi già yếu vẫn chưa một lời than.',
      'Một mùa hè, mẹ qua đời khi người con đang mãi vui chơi. Người con trở về chỉ còn thấy ngôi nhà vắng. Quá ân hận, người con đi tìm mẹ khắp nơi và hóa thành chim tu hú kêu da diết.',
      'Từ đó, mỗi mùa hè chim tu hú lại cất tiếng gọi mẹ. Người xưa dặn con cháu: hãy ngoan ngoãn, hiếu thảo với cha mẹ ngay khi còn có thể.',
    ],
    'Mẹ hỏi bé: Bé có thể giúp mẹ việc gì nhỏ hôm nay?'),
];

const WORLD = [
  world('co-be-quang-khan-do', 'Cô bé quàng khăn đỏ', 'Đức', 'Anh em Grimm', 'Cổ tích', '5–8 tuổi',
    'Cô bé quàng khăn đỏ đi thăm bà và gặp sói dọc đường, may mắn được bác thợ săn cứu.',
    [
      'Ngày xưa có một cô bé luôn đội chiếc khăn đỏ, ai cũng gọi là Cô bé quàng khăn đỏ. Một hôm, mẹ bảo cô mang bánh và sữa đến nhà bà ngoài bìa rừng, dặn đi thẳng đường và đừng nói chuyện với người lạ.',
      'Trong rừng, cô gặp một con sói. Sói hỏi thăm đường đến nhà bà rồi chạy trước. Khi cô đến nơi, sói đã giả làm bà nằm trên giường. Cô bé thấy bà có tai to, mắt to, miệng to thì sói lao tới.',
      'Bác thợ săn nghe tiếng kêu chạy đến, đuổi sói và cứu được cô bé cùng bà ngoại. Cô bé hứa từ nay sẽ nghe lời mẹ và không tin người lạ trong rừng.',
    ],
    'Mẹ hỏi bé: Khi đi đường, mình có nên nói chuyện với người lạ không?'),

  world('hansel-va-gretel', 'Hansel và Gretel', 'Đức', 'Anh em Grimm', 'Cổ tích', '7–10 tuổi',
    'Hai anh em bị lạc trong rừng, tìm được ngôi nhà bánh kẹo và thắng mụ phù thủy độc ác.',
    [
      'Hansel và Gretel sống với cha và mẹ kế nghèo. Vì quá túng thiếu, người cha đành đưa hai anh em vào rừng. Hansel đã rắc những viên sỏi trắng để tìm đường về, nhưng lần sau em chỉ có vụn bánh mì và chim đã ăn hết.',
      'Hai anh em đi mãi và gặp một ngôi nhà làm bằng bánh kẹo. Một mụ phù thủy sống trong đó giả vờ tốt bụng, mời hai em vào rồi giam Hansel lại, định béo lên để ăn thịt. Gretel phải làm việc vất vả cho mụ.',
      'Gretel thông minh đã lừa mụ phù thủy chui vào lò nướng và đóng cửa lại. Hai anh em lấy châu báu rồi tìm được đường về nhà. Từ đó, gia đình sống hạnh phúc bên nhau.',
    ],
    'Mẹ hỏi bé: Hai anh em đã giúp nhau vượt qua khó khăn thế nào?'),

  world('bach-tuyet-va-bay-chu-lun', 'Bạch Tuyết và bảy chú lùn', 'Đức', 'Anh em Grimm', 'Cổ tích', '5–9 tuổi',
    'Nàng Bạch Tuyết trốn mẹ kế độc ác, sống cùng bảy chú lùn và được cứu sống.',
    [
      'Bạch Tuyết có làn da trắng như tuyết, môi đỏ như son. Mẹ kế ghen tị vì gương thần luôn nói Bạch Tuyết đẹp nhất. Bà ta sai người đưa Bạch Tuyết vào rừng, nhưng nàng được tha và tìm thấy ngôi nhà của bảy chú lùn.',
      'Bảy chú lùn thương Bạch Tuyết, cho nàng ở cùng và dặn không mở cửa cho người lạ. Mẹ kế hóa thành bà lão bán quả táo độc. Bạch Tuyết cắn thử rồi ngất đi. Các chú lùn đặt nàng trong quan tài pha lê.',
      'Một hoàng tử đi qua, thấy Bạch Tuyết xinh đẹp liền cúi xuống. Miếng táo độc rơi ra, nàng tỉnh dậy. Hoàng tử đưa nàng về cung, còn mẹ kế độc ác phải nhận kết đắng. Bạch Tuyết sống hạnh phúc bên những người thương yêu nàng.',
    ],
    'Mẹ hỏi bé: Vì sao mẹ kế lại ghen tị với Bạch Tuyết?'),

  world('cong-chua-ngu-trong-rung', 'Công chúa ngủ trong rừng', 'Đức', 'Anh em Grimm', 'Cổ tích', '5–9 tuổi',
    'Công chúa bị lời nguyền ngủ trăm năm và được hoàng tử đánh thức bằng nụ hôn.',
    [
      'Khi công chúa chào đời, nhà vua mở tiệc lớn. Một bà tiên không được mời đã nguyền rằng công chúa sẽ bị kim quay đâm vào tay và chết. Bà tiên tốt giúp giảm lời nguyền: công chúa sẽ ngủ một trăm năm thay vì chết.',
      'Lớn lên, công chúa tò mò chạm vào chiếc kim quay và ngất đi. Lời nguyền khiến cả lâu đài chìm vào giấc ngủ. Xung quanh mọc lên rừng hồng gai dày đặc, che kín lối vào.',
      'Một trăm năm sau, một hoàng tử dũng cảm vượt qua rừng gai, tìm đến công chúa và trao nàng nụ hôn. Công chúa tỉnh dậy, cả lâu đài cũng tỉnh theo. Hai người cưới nhau và sống hạnh phúc.',
    ],
    'Mẹ hỏi bé: Điều gì đã phá được lời nguyền?'),

  world('rapunzel', 'Rapunzel', 'Đức', 'Anh em Grimm', 'Cổ tích', '6–10 tuổi',
    'Cô gái có mái tóc dài bị giam trong tháp, dùng tóc giúp hoàng tử leo lên và cuối cùng đoàn tụ.',
    [
      'Một cặp vợ chồng nghèo mong có con. Người vợ thèm rau cải trong vườn của mụ phù thủy. Người chồng liều hái trộm và bị mụ bắt gặp, phải hứa giao đứa con sinh ra cho mụ. Đứa bé gái được đặt tên là Rapunzel.',
      'Mụ phù thủy giam Rapunzel trong một tòa tháp cao không cửa. Mỗi lần đến, mụ gọi: “Rapunzel ơi, hãy thả tóc xuống!” Mái tóc dài của nàng liền rủ xuống như chiếc thang. Một hoàng tử đi ngang, nghe tiếng hát và yêu nàng.',
      'Hoàng tử học cách gọi Rapunzel thả tóc và lên thăm nàng. Mụ phù thủy phát hiện, cắt tóc và đày nàng vào rừng. Hoàng tử buồn bã đi tìm, nhiều năm sau gặp lại nàng cùng hai đứa con. Hai người trở về vương quốc và sống hạnh phúc.',
    ],
    'Mẹ hỏi bé: Rapunzel đã dùng mái tóc của mình như thế nào?'),

  world('rumplestiltskin', 'Rumpelstiltskin', 'Đức', 'Anh em Grimm', 'Cổ tích', '6–10 tuổi',
    'Cô gái phải kéo rơm thành vàng, được chú lùn giúp với điều kiện đoán đúng tên.',
    [
      'Một người cha khoe con gái mình có thể kéo rơm thành vàng. Nhà vua bắt cô gái làm thử. Cô khóc vì không biết làm, thì một chú lùn xuất hiện, giúp cô kéo rơm thành vàng để đổi lấy chiếc vòng của cô.',
      'Lần sau, cô lại được giao nhiều rơm hơn. Chú lùn giúp và lấy đi chiếc nhẫn. Đến lần thứ ba, cô không còn gì để đưa. Chú lùn bảo: “Khi con làm hoàng hậu, hãy giao đứa con đầu lòng cho ta.” Cô buộc phải đồng ý.',
      'Khi có con, cô van xin chú lùn tha cho. Chú cho cô ba ngày để đoán tên mình. Nhờ người hầu nghe được chú hát, cô biết tên là Rumpelstiltskin và nói ra đúng lúc. Chú lùn tức giận biến mất, cô và con được sống bình yên.',
    ],
    'Mẹ hỏi bé: Câu chuyện dạy mình điều gì về lời hứa?'),

  world('nhac-si-thanh-bremen', 'Những nhạc sĩ thành Bremen', 'Đức', 'Anh em Grimm', 'Cổ tích loài vật', '4–8 tuổi',
    'Bốn con vật già cùng nhau đi làm nhạc sĩ và đuổi được bọn cướp khỏi ngôi nhà.',
    [
      'Một con lừa già bị chủ định bỏ, bèn quyết định lên đường đến thành Bremen làm nhạc sĩ. Trên đường, nó gặp chó, mèo và gà trống cũng bị chủ ruồng bỏ. Bốn bạn rủ nhau cùng đi.',
      'Đêm đến, chúng thấy một ngôi nhà sáng đèn của bọn cướp. Bốn con vật bàn nhau đứng chồng lên nhau: lừa đứng dưới, chó leo lên, mèo leo tiếp, gà trống đứng trên cùng. Rồi chúng cùng kêu vang.',
      'Bọn cướp nghe tiếng động lạ, tưởng ma quỷ đến nên bỏ chạy. Bốn bạn chiếm ngôi nhà và sống vui vẻ bên nhau. Câu chuyện nhắc bé rằng đoàn kết và sự khéo léo có thể giúp ta vượt qua khó khăn.',
    ],
    'Mẹ hỏi bé: Bốn bạn đã phối hợp với nhau như thế nào?'),

  world('hoang-tu-ech', 'Hoàng tử ếch', 'Đức', 'Anh em Grimm', 'Cổ tích', '5–8 tuổi',
    'Công chúa giữ lời hứa với chú ếch và phát hiện chú chính là hoàng tử bị phù phép.',
    [
      'Một công chúa làm rơi quả bóng vàng xuống giếng sâu. Một chú ếch giúp nàng lấy lại, đổi lại nàng phải cho chú ăn cùng và ngủ cùng. Công chúa hứa cho xong, nhưng lấy được bóng rồi thì bỏ chạy.',
      'Hôm sau, ếch đến gõ cửa cung điện. Nhà vua biết chuyện, bảo công chúa phải giữ lời hứa. Công chúa miễn cưỡng cho ếch vào. Khi ếch chạm vào giường, nó bỗng biến thành một hoàng tử khôi ngô.',
      'Hoàng tử kể mình bị phù thủy biến thành ếch, chỉ được giải thoát khi có người giữ lời hứa. Công chúa ân hận vì đã định nuốt lời. Hai người kết hôn và sống hạnh phúc. Câu chuyện nhắc bé giữ lời hứa của mình.',
    ],
    'Mẹ hỏi bé: Giữ lời hứa quan trọng như thế nào?'),

  world('muoi-hai-cong-chua-nhay-mua', 'Mười hai công chúa nhảy múa', 'Đức', 'Anh em Grimm', 'Cổ tích', '7–10 tuổi',
    'Mười hai công chúa bí mật nhảy múa mỗi đêm, một chàng lính nghèo tìm ra bí mật.',
    [
      'Nhà vua có mười hai cô con gái xinh đẹp. Mỗi sáng, giày của các công chúa đều mòn vẹn dù đêm qua họ ngủ trong phòng khóa kín. Nhà vua treo thưởng cho ai tìm ra bí mật.',
      'Một chàng lính nghèo nhận lời thử. Một bà lão cho chàng chiếc áo tàng hình và dặn không uống rượu các công chúa mời. Đêm đến, chàng giả ngủ và đi theo các công chúa vào một cánh cửa bí mật dẫn xuống lâu đài dưới lòng đất.',
      'Ở đó, mười hai công chúa nhảy múa cùng các hoàng tử trong ánh đèn rực rỡ. Chàng lính lấy một chiếc cốc làm bằng chứng. Sáng hôm sau, chàng kể lại mọi chuyện và được nhà vua gả một công chúa làm vợ.',
    ],
    'Mẹ hỏi bé: Chàng lính đã kiên trì tìm ra bí mật như thế nào?'),

  world('con-ngong-vang', 'Con ngỗng vàng', 'Đức', 'Anh em Grimm', 'Cổ tích', '4–8 tuổi',
    'Chàng trai tốt bụng chia bánh cho ông lão và nhận được con ngỗng vàng kỳ lạ.',
    [
      'Một chàng trai hiền lành vào rừng đốn củi, mang theo bánh và nước. Ông lão nghèo xin ăn, chàng vui vẻ chia phần của mình. Ông lão cảm ơn và tặng chàng một con ngỗng có bộ lông vàng óng.',
      'Chàng trai mang ngỗng đi tìm vận may. Ai chạm vào ngỗng cũng bị dính chặt. Cô con gái nhà hàng, cô hầu, rồi cả cha xứ lần lượt bị dính vào nhau, tạo thành một đoàn người kéo đi khắp nơi.',
      'Công chúa buồn cười vì cảnh tượng ấy đến mức bật cười, điều mà trước đây nàng chưa từng làm. Nhà vua giữ lời hứa, gả công chúa cho chàng trai tốt bụng. Chàng được sống hạnh phúc bên gia đình.',
    ],
    'Mẹ hỏi bé: Vì sao chàng trai tốt bụng lại gặp may?'),

  world('nang-tien-ca', 'Nàng tiên cá', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '7–11 tuổi',
    'Nàng tiên cá đánh đổi giọng hát để có đôi chân, học về tình yêu và sự hy sinh.',
    [
      'Dưới đáy biển có một nàng tiên cá nhỏ, con út của vua biển. Nàng mong được lên mặt đất nhìn thế giới loài người. Khi đủ tuổi, nàng nổi lên, thấy một hoàng tử trên con tàu và đem lòng yêu chàng.',
      'Một cơn bão đánh chìm tàu, nàng tiên cá cứu hoàng tử rồi đưa chàng vào bờ. Để có đôi chân và ở bên chàng, nàng tìm đến mụ phù thủy biển, đánh đổi giọng hát của mình. Mỗi bước đi giờ đau như dao cắt.',
      'Hoàng tử không nhận ra nàng, lại yêu một công chúa khác. Nàng tiên cá đau lòng nhưng không nỡ lấy mạng chàng để trở về biển. Cuối cùng nàng hóa thành bọt biển, nhưng được các nàng tiên đón lấy. Câu chuyện nói về tình yêu trong sáng và sự hy sinh.',
    ],
    'Mẹ hỏi bé: Nàng tiên cá đã hy sinh điều gì?'),

  world('vit-con-xau-xi', 'Vịt con xấu xí', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '4–8 tuổi',
    'Chú vịt bị chê xấu, lớn lên hóa thành thiên nga xinh đẹp và tìm được vị trí của mình.',
    [
      'Một vịt mẹ ấp nở đàn con. Một chú vịt con có bộ lông xám xịt, to hơn các anh chị nên bị cả đàn chê cười. Chú buồn bã bỏ đi, gặp nhiều con vật khác cũng xua đuổi mình.',
      'Mùa đông đến, chú vịt phải trốn trong đám lau sậy để tránh rét. Chú luôn tự hỏi vì sao mình lại khác biệt và ước gì mình đẹp hơn.',
      'Mùa xuân đến, chú nhìn xuống mặt hồ và thấy mình đã hóa thành một chú thiên nga trắng muốt tuyệt đẹp. Đàn thiên nga đón chú về. Chú nhận ra mình vốn không xấu xí, chỉ là chưa đến lúc trưởng thành. Câu chuyện nhắc bé yêu thương bản thân và không chê bai người khác.',
    ],
    'Mẹ hỏi bé: Khi bị chê bai, mình nên nghĩ về mình thế nào?'),

  world('hoang-de-mac-ao-moi', 'Hoàng đế mặc áo mới', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '5–9 tuổi',
    'Vị hoàng đế ham đẹp bị lừa mặc bộ áo không có thật, chỉ em bé dám nói sự thật.',
    [
      'Có một hoàng đế chỉ thích quần áo đẹp. Hai kẻ lừa đảo hứa may cho ông bộ áo đặc biệt: chỉ người thông minh và trung thực mới nhìn thấy. Thật ra bộ áo không hề tồn tại.',
      'Quần thần sợ bị coi là kém cỏi nên đều giả vờ khen bộ áo đẹp. Hoàng đế cũng không dám nói mình không thấy gì. Ngày ông mặc áo đi diễu hành, ai cũng ca ngợi để giữ thể diện.',
      'Chỉ một em bé chỉ tay và nói: “Nhưng hoàng đế có mặc gì đâu!” Mọi người bắt đầu xì xào. Hoàng đế xấu hổ nhưng vẫn phải đi tiếp. Câu chuyện nhắc bé hãy dũng cảm nói sự thật và không sợ điều người khác nghĩ.',
    ],
    'Mẹ hỏi bé: Vì sao mọi người không dám nói thật?'),

  world('chim-hoa-mi', 'Chim họa mi', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '5–9 tuổi',
    'Chú chim họa mi hót hay hơn mọi món đồ quý và dạy hoàng đế hiểu giá trị của tình cảm chân thành.',
    [
      'Hoàng đế nghe nói trong rừng có chú chim họa mi hót rất hay. Ông sai người đi tìm. Khi nghe tiếng hót, ông xúc động rơi lệ. Chim họa mi được mời vào cung, nhưng vua dần thích món chim máy bằng vàng lấp lánh hơn.',
      'Con chim máy chỉ hót mãi một bài và bị hỏng. Hoàng đế lâm bệnh nặng, thần chết đến bên giường. Mọi người bỏ đi, chỉ còn chú chim họa mi thật bay về, hót cho ông nghe.',
      'Tiếng hót của chim họa mi xua tan bệnh tật và nỗi sợ trong lòng hoàng đế. Ông hiểu rằng những món đồ hào nhoáng không thể thay thế tình cảm chân thành. Chim họa mi xin được trở về rừng, thỉnh thoảng lại đến hót cho ông.',
    ],
    'Mẹ hỏi bé: Món quà nào quý hơn đồ chơi đắt tiền?'),

  world('ba-chua-tuyet', 'Bà chúa tuyết', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '7–11 tuổi',
    'Cô bé Gerda đi tìm bạn Kay bị Bà chúa tuyết mang đi, và tình bạn ấm áp đã cứu bạn.',
    [
      'Kay và Gerda là hai bạn thân. Một ngày, những mảnh kính của quỷ rơi vào mắt và tim Kay khiến cậu trở nên lạnh lùng. Sau đó, Bà chúa tuyết xuất hiện, hôn Kay và đưa cậu về cung điện băng giá của mình.',
      'Gerda quyết định đi tìm bạn. Cô bé trải qua nhiều thử thách, gặp bà lão làm vườn, công chúa, bọn cướp và chú tuần lộc. Tình bạn và lòng dũng cảm giúp cô không bỏ cuộc.',
      'Cuối cùng Gerda tìm thấy Kay trong cung điện tuyết. Nước mắt của cô rơi xuống làm tan mảnh kính trong tim Kay. Hai bạn cùng trở về nhà. Câu chuyện ca ngợi tình bạn chân thành có thể sưởi ấm cả mùa đông lạnh giá.',
    ],
    'Mẹ hỏi bé: Vì sao Gerda không bỏ cuộc khi tìm bạn?'),

  world('chu-linh-chi', 'Chú lính chì dũng cảm', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '5–9 tuổi',
    'Chú lính chì một chân kiên cường trải qua nhiều sóng gió và giữ trọn tình cảm.',
    [
      'Trong món quà sinh nhật có một chú lính chì bị thiếu một chân vì thiếu chì. Chú lính đứng nghiêm trên bàn, đem lòng yêu nàng vũ công giấy duyên dáng.',
      'Một hôm, chú bị gió thổi rơi khỏi cửa sổ, trôi theo dòng nước, bị cá nuốt rồi lại trở về căn nhà cũ. Nhưng chú vẫn bị xếp xó, không được gần nàng vũ công.',
      'Sau đó, chú lính và nàng vũ công cùng bị ném vào lửa. Chú vẫn đứng nghiêm, không hề sợ hãi. Khi lửa tắt, người ta thấy chú lính chì đã chảy thành một trái tim nhỏ. Câu chuyện ca ngợi lòng kiên cường và tình cảm son sắt.',
    ],
    'Mẹ hỏi bé: Vì sao chú lính chì được gọi là dũng cảm?'),

  world('co-be-ban-diem', 'Cô bé bán diêm', 'Đan Mạch', 'Hans Christian Andersen', 'Cổ tích', '6–10 tuổi',
    'Cô bé nghèo bán diêm trong đêm giao thừa, tìm thấy chút ấm áp trong những giấc mơ.',
    [
      'Đêm giao thừa, trời rét cắt da. Một cô bé nghèo đi bán diêm, chân trần, bụng đói. Không ai mua diêm, cô không dám về nhà vì sợ cha mắng. Cô ngồi nép vào góc tường.',
      'Cô bé quẹt một que diêm để sưởi ấm. Ánh lửa hiện lên bếp lò ấm áp, rồi bàn ăn thịnh soạn, rồi cây thông Nô-en và người bà hiền từ. Mỗi lần diêm tắt, những hình ảnh đẹp cũng tan biến.',
      'Cô quẹt hết những que diêm còn lại để giữ bà ở bên. Sáng hôm sau, người ta thấy cô bé nằm im trong góc tường, trên môi còn nụ cười. Câu chuyện nhắc chúng ta biết yêu thương và sẻ chia với những người khó khăn.',
    ],
    'Mẹ hỏi bé: Nếu gặp người khó khăn, mình có thể giúp gì?'),

  world('lo-lem', 'Lọ Lem', 'Pháp', 'Charles Perrault', 'Cổ tích', '5–9 tuổi',
    'Cô gái hiền lành bị mẹ kế bắt làm việc, được bà tiên giúp đi dự hội và gặp hoàng tử.',
    [
      'Lọ Lem sống với mẹ kế và hai cô chị kế. Cô phải làm hết việc nhà, ngồi bên bếp tro nên bị gọi là Lọ Lem. Khi hoàng tử mở hội, mẹ kế không cho cô đi.',
      'Bà tiên hiện ra, biến quả bí thành xe ngựa, chuột thành ngựa, và cho Lọ Lem bộ váy đẹp cùng đôi hài thủy tinh. Bà dặn cô phải về trước nửa đêm. Hoàng tử say mê nhảy múa cùng cô.',
      'Khi chuông điểm mười hai giờ, Lọ Lem vội chạy về và đánh rơi một chiếc hài. Hoàng tử cho người thử hài khắp vương quốc. Chỉ chân Lọ Lem vừa chiếc hài. Hoàng tử nhận ra cô và hai người kết hôn.',
    ],
    'Mẹ hỏi bé: Nhờ đâu Lọ Lem được đi dự hội?'),

  world('meo-di-hia', 'Mèo đi hia', 'Pháp', 'Charles Perrault', 'Cổ tích', '5–9 tuổi',
    'Chú mèo thông minh giúp chàng trai nghèo trở nên giàu có và cưới công chúa.',
    [
      'Một ông lão mất để lại cho ba con trai gia tài. Người anh được nhà cửa, người giữa được tiền, còn chàng út chỉ được một con mèo. Chàng buồn lắm, nhưng mèo nói: “Hãy may cho tôi một đôi hia, tôi sẽ giúp chủ.”',
      'Mèo đi hia bắt thỏ, chim dâng lên vua và nhân danh “Hầu tước Carabas” để tạo tiếng tăm cho chủ. Mèo còn lừa tên phù thủy khổng lồ, khiến hắn biến thành chuột rồi ăn thịt hắn, lấy cả lâu đài cho chàng.',
      'Nhà vua tin rằng chàng trai là quý tộc giàu có, bèn gả công chúa cho chàng. Chàng út trở thành người may mắn nhờ trí thông minh và lòng trung thành của chú mèo. Câu chuyện ca ngợi sự nhanh trí và tình bạn.',
    ],
    'Mẹ hỏi bé: Chú mèo đã giúp chủ bằng cách nào?'),

  world('nguoi-dep-va-quai-vat', 'Người đẹp và Quái vật', 'Pháp', 'Jeanne-Marie Leprince de Beaumont', 'Cổ tích', '6–10 tuổi',
    'Cô gái xinh đẹp học cách yêu thương trái tim tốt bụng của quái vật và phá bỏ phép thuật.',
    [
      'Một thương gia lạc vào lâu đài của quái vật và bị bắt vì hái trộm một bông hồng. Quái vật tha cho ông với điều kiện một trong các con gái phải đến ở cùng nó. Cô con gái út xinh đẹp, hiền lành tình nguyện đi thay cha.',
      'Ban đầu, Người đẹp sợ hãi quái vật. Nhưng càng ngày, cô nhận ra quái vật có trái tim nhân hậu, luôn chăm sóc và tôn trọng cô. Hai người trở thành bạn thân. Quái vật chỉ mong cô ở lại bên mình.',
      'Khi Người đẹp nhớ nhà xin về thăm, quái vật buồn nhưng đồng ý. Cô trở về muộn và thấy quái vật đau khổ vì nhớ mình. Cô nhận ra mình yêu chàng. Lời yêu thương phá tan phép thuật, quái vật trở lại thành hoàng tử. Hai người sống hạnh phúc.',
    ],
    'Mẹ hỏi bé: Điều gì ở quái vật khiến Người đẹp yêu chàng?'),

  world('rau-xanh', 'Râu Xanh', 'Pháp', 'Charles Perrault', 'Cổ tích', '8–11 tuổi',
    'Câu chuyện về người đàn ông bí ẩn và căn phòng cấm, nhắc bé cẩn trọng và giữ lời.',
    [
      'Một người đàn ông giàu có nhưng có bộ râu xanh kỳ lạ, nhiều lần lấy vợ rồi vợ đều biến mất. Một cô gái trẻ vì gia cảnh khó khăn đã đồng ý lấy ông ta. Ông cho cô toàn quyền trong nhà, chỉ cấm mở một căn phòng nhỏ.',
      'Khi ông đi xa, cô gái tò mò mở cánh cửa cấm và phát hiện bí mật kinh hoàng. Chiếc chìa khóa bị dính vết máu không thể lau sạch. Râu Xanh trở về, biết cô đã mở cửa và nổi giận.',
      'May mắn thay, hai anh trai của cô gái đến kịp lúc và cứu cô. Râu Xanh bị trừng phạt. Câu chuyện nhắc chúng ta phải cẩn trọng với người lạ và biết giữ lời hứa an toàn.',
    ],
    'Mẹ hỏi bé: Vì sao không nên tự ý vào nơi nguy hiểm?'),

  world('cau-be-ti-hon', 'Cậu bé tí hon', 'Pháp', 'Charles Perrault', 'Cổ tích', '5–9 tuổi',
    'Cậu bé nhỏ xíu nhưng thông minh, cứu gia đình và giúp mọi người vượt qua khó khăn.',
    [
      'Một gia đình nghèo sinh được cậu con trai nhỏ xíu như ngón tay cái, nên gọi là Tí Hon. Cậu bé tuy nhỏ nhưng nhanh trí và biết quan tâm gia đình. Khi nhà hết lương thực, cậu giúp cha mẹ tìm cách sống qua mùa đói.',
      'Một lần, cậu bị lạc vào rừng và gặp nhiều nguy hiểm. Nhờ nhỏ bé, cậu luồn lách qua kẽ lá, trốn khỏi những con vật to lớn. Cậu còn dùng trí thông minh để lấy lại đồ cho gia đình.',
      'Cuối cùng, Tí Hon trở về nhà an toàn. Cậu được mọi người yêu mến vì lòng dũng cảm và hiếu thảo. Câu chuyện nhắc bé rằng thân hình nhỏ bé không quan trọng bằng trí tuệ và tấm lòng tốt.',
    ],
    'Mẹ hỏi bé: Tí Hon đã dùng trí thông minh để giúp gia đình thế nào?'),

  world('jack-va-cay-dau-than', 'Jack và cây đậu thần', 'Anh', 'Truyện dân gian Anh', 'Cổ tích', '5–9 tuổi',
    'Jack đổi bò lấy hạt đậu thần, trèo lên mây và lấy lại kho báu từ người khổng lồ.',
    [
      'Jack sống với mẹ trong ngôi nhà nghèo. Mẹ sai cậu đem con bò duy nhất ra chợ bán. Dọc đường, Jack gặp một người đàn ông đổi con bò lấy mấy hạt đậu thần. Mẹ tức giận ném hạt đậu ra vườn.',
      'Sáng hôm sau, hạt đậu mọc thành cây cao chạm mây. Jack trèo lên, thấy một lâu đài của người khổng lồ. Cậu lấy trộm túi vàng, con gà đẻ trứng vàng và chiếc đàn thần. Lần nào người khổng lồ cũng đuổi theo nhưng Jack kịp tuột xuống.',
      'Lần cuối, Jack chặt đứt cây đậu khiến người khổng lồ ngã xuống. Cậu và mẹ từ đó có cuộc sống đầy đủ. Câu chuyện nhắc bé về lòng dũng cảm, sự nhanh trí và biết bảo vệ gia đình.',
    ],
    'Mẹ hỏi bé: Jack đã dũng cảm như thế nào?'),

  world('ba-chu-heo-con', 'Ba chú heo con', 'Anh', 'Truyện dân gian Anh', 'Cổ tích loài vật', '3–7 tuổi',
    'Ba chú heo xây nhà bằng rơm, gỗ và gạch; chỉ ngôi nhà gạch chống được sói.',
    [
      'Ba chú heo con rời mẹ đi xây nhà riêng. Heo út lười biếng xây nhà bằng rơm cho nhanh. Heo thứ hai xây nhà bằng gỗ. Heo cả chăm chỉ xây nhà bằng gạch vững chắc.',
      'Một con sói đến, thổi bay nhà rơm và nhà gỗ. Hai chú heo chạy đến nhà heo cả. Sói thổi mãi mà ngôi nhà gạch vẫn không đổ.',
      'Sói tức giận trèo lên mái nhà, nhưng heo cả đã đun sẵn nồi nước sôi. Sói rơi xuống, bỏ chạy. Ba chú heo sống vui vẻ trong ngôi nhà gạch. Câu chuyện nhắc bé làm việc gì cũng cần chăm chỉ và cẩn thận.',
    ],
    'Mẹ hỏi bé: Vì sao ngôi nhà gạch không bị sói thổi đổ?'),

  world('goldilocks', 'Goldilocks và ba chú gấu', 'Anh', 'Truyện dân gian Anh', 'Cổ tích', '3–7 tuổi',
    'Cô bé tóc vàng vào nhà gấu khi không có ai, thử cháo, ghế và giường của ba chú gấu.',
    [
      'Có một cô bé tóc vàng tên Goldilocks đi lạc trong rừng. Cô thấy một ngôi nhà nhỏ và bước vào. Trong nhà có ba bát cháo: bát to quá nóng, bát vừa quá lạnh, bát nhỏ vừa ngon. Cô ăn hết bát cháo nhỏ.',
      'Goldilocks thử ngồi ba chiếc ghế. Ghế to quá cứng, ghế vừa quá mềm, ghế nhỏ vừa vặn thì bị cô làm gãy. Cô lên phòng ngủ, thử ba chiếc giường và ngủ thiếp đi trên chiếc giường nhỏ nhất.',
      'Ba chú gấu trở về, thấy cháo bị ăn, ghế bị gãy và có người lạ trên giường. Goldilocks tỉnh dậy, sợ hãi chạy về nhà. Câu chuyện nhắc bé không nên tự ý vào nhà người khác khi không có phép.',
    ],
    'Mẹ hỏi bé: Vì sao không nên vào nhà người lạ?'),

  world('chu-ga-mai-do', 'Chú gà mái đỏ nhỏ', 'Anh', 'Truyện dân gian Anh', 'Cổ tích loài vật', '3–7 tuổi',
    'Gà mái đỏ nhỏ một mình làm hết việc, còn các bạn lười không giúp thì không được ăn bánh.',
    [
      'Gà mái đỏ nhỏ tìm thấy hạt lúa mì. Cô hỏi các bạn mèo, chó và vịt ai giúp gieo hạt. Ai cũng bận, không ai giúp. Gà tự gieo hạt, chăm sóc đến khi lúa chín.',
      'Gà hỏi ai giúp gặt lúa, xay bột, nướng bánh. Các bạn vẫn từ chối. Một mình gà làm hết mọi việc, cuối cùng nướng được chiếc bánh thơm phức.',
      'Khi bánh chín, các bạn ngửi thấy mùi thơm liền chạy đến xin ăn. Gà hỏi: “Ai đã giúp tôi làm bánh?” Không ai trả lời. Gà nói: “Vậy tôi sẽ tự ăn một mình.” Câu chuyện nhắc bé biết chia sẻ công việc và trân trọng người chăm chỉ.',
    ],
    'Mẹ hỏi bé: Khi người khác làm việc vất vả, mình có nên giúp không?'),

  world('nguoi-banh-gung', 'Người bánh gừng', 'Anh', 'Truyện dân gian Anh', 'Cổ tích loài vật', '3–7 tuổi',
    'Chiếc bánh gừng sống dậy, chạy trốn khỏi mọi người cho đến khi gặp chú cáo thông minh.',
    [
      'Một bà lão nướng chiếc bánh gừng hình người. Khi bánh vừa chín, nó bỗng sống dậy và chạy ra khỏi lò. Bà lão, ông lão, con bò, con ngựa đều đuổi theo nhưng không kịp.',
      'Bánh gừng chạy rất nhanh, vừa chạy vừa hát: “Chạy đi, chạy đi, không ai bắt được ta!” Nó chạy qua cánh đồng, qua dòng suối, gặp nhiều con vật nhưng vẫn không dừng lại.',
      'Đến bờ sông, một chú cáo ngỏ ý cõng bánh gừng qua. Khi ra giữa sông, cáo nói bánh gừng trèo lên mũi mình cho khỏi ướt. Bánh gừng vừa trèo lên thì cáo há miệng ăn mất. Câu chuyện nhắc bé không nên quá tự tin và mất cảnh giác.',
    ],
    'Mẹ hỏi bé: Vì sao bánh gừng bị cáo ăn mất?'),

  world('cu-cai-khong-lo', 'Củ cải khổng lồ', 'Nga', 'Truyện dân gian Nga', 'Cổ tích loài vật', '3–6 tuổi',
    'Ông bà và các con vật cùng chung sức nhổ được củ cải khổng lồ.',
    [
      'Ông lão trồng một củ cải. Củ cải lớn nhanh và to khổng lồ. Mùa thu, ông ra nhổ củ cải nhưng kéo mãi không lên. Ông gọi bà lão đến giúp.',
      'Bà lão nắm áo ông, ông nắm củ cải, hai người kéo mãi vẫn không lên. Bà gọi cháu gái, cháu gái gọi con chó, con chó gọi con mèo, con mèo gọi con chuột.',
      'Cuối cùng, nhờ cả con chuột nhỏ bé cũng chung sức, củ cải khổng lồ bật lên khỏi mặt đất. Mọi người vui mừng chia nhau củ cải. Câu chuyện nhắc bé rằng đoàn kết sẽ tạo nên sức mạnh.',
    ],
    'Mẹ hỏi bé: Vì sao cả nhà phải cùng nhau nhổ củ cải?'),

  world('kolobok', 'Kolobok – Bánh mì tròn', 'Nga', 'Truyện dân gian Nga', 'Cổ tích loài vật', '3–6 tuổi',
    'Chú bánh mì tròn lăn khỏi nhà, gặp nhiều con vật và bị cáo lừa.',
    [
      'Bà lão làm một chiếc bánh mì tròn nhỏ, đặt lên cửa sổ cho nguội. Bánh mì bỗng sống dậy, lăn khỏi nhà và đi vào rừng. Trên đường, nó gặp thỏ, sói và gấu, nhưng đều hát và lăn đi mất.',
      'Các con vật muốn ăn thịt bánh mì, nhưng bánh mì nhanh nhẹn nói: “Ta đã rời khỏi ông bà, rời khỏi thỏ, sói, gấu, ta cũng sẽ rời khỏi ngươi!” rồi lăn tiếp.',
      'Cuối cùng, cáo gặp bánh mì. Cáo khen bánh hát hay và nhờ bánh trèo lên mũi mình hát lại. Bánh mì vừa trèo lên thì cáo ăn mất. Câu chuyện nhắc bé đừng quá kiêu căng và phải biết đề phòng.',
    ],
    'Mẹ hỏi bé: Ai là người thông minh nhất trong truyện?'),

  world('masha-va-gau', 'Masha và gấu', 'Nga', 'Truyện dân gian Nga', 'Cổ tích', '4–8 tuổi',
    'Cô bé Masha lạc vào nhà gấu, dùng trí thông minh để trở về với ông bà.',
    [
      'Masha đi vào rừng hái nấm và bị lạc. Cô tìm thấy một ngôi nhà nhỏ, bước vào và dọn dẹp giúp. Ngôi nhà là của một con gấu lớn. Gấu trở về, giữ Masha lại để nấu cơm và dọn nhà cho mình.',
      'Masha không thể chạy trốn vì gấu canh chừng. Cô nghĩ ra kế: nướng bánh, đặt vào giỏ và nói với gấu mang giỏ về cho ông bà. Gấu đồng ý, nhưng Masha lén chui vào giỏ.',
      'Gấu mang giỏ đi, thấy mệt định ăn bánh thì Masha trong giỏ nói: “Đừng ăn, hãy mang về cho ông bà!” Gấu sợ, mang giỏ đến tận nhà. Masha nhảy ra, ông bà mừng rỡ. Câu chuyện ca ngợi sự thông minh, nhanh trí.',
    ],
    'Mẹ hỏi bé: Masha đã thoát khỏi nhà gấu bằng cách nào?'),

  world('cong-chua-ech', 'Công chúa ếch', 'Nga', 'Truyện dân gian Nga', 'Cổ tích thần kỳ', '6–10 tuổi',
    'Hoàng tử lấy ếch làm vợ, phát hiện nàng là công chúa bị phù phép và tìm cách cứu nàng.',
    [
      'Vua cha muốn các con trai lấy vợ, bèn cho mỗi người bắn một mũi tên; mũi tên rơi ở đâu thì cưới vợ ở đó. Mũi tên của hoàng tử út rơi xuống đầm, vào chỗ một con ếch. Chàng đành đưa ếch về cung.',
      'Ếch thật ra là công chúa Vasilisa bị phù thủy biến hình. Ban đêm, nàng trở lại hình người và làm mọi việc khéo léo. Hoàng tử phát hiện, đốt da ếch để giữ nàng ở lại, nhưng điều đó khiến nàng bị phù thủy bắt đi.',
      'Hoàng tử đau buồn, lên đường tìm vợ. Trải qua nhiều thử thách, chàng tìm đến lâu đài phù thủy, phá bỏ phép thuật và cứu được công chúa. Hai người trở về sum họp. Câu chuyện ca ngợi tình yêu và sự kiên trì.',
    ],
    'Mẹ hỏi bé: Hoàng tử đã kiên trì tìm công chúa như thế nào?'),

  world('vasilisa-nguoi-dep', 'Vasilisa Người Đẹp', 'Nga', 'Truyện dân gian Nga', 'Cổ tích thần kỳ', '7–11 tuổi',
    'Cô bé Vasilisa được búp bê thần giúp đỡ vượt qua mụ phù thủy Baba Yaga.',
    [
      'Vasilisa sống với mẹ kế và hai cô chị độc ác. Mẹ ruột mất, để lại cho cô một búp bê nhỏ và dặn luôn mang theo. Mẹ kế bắt Vasilisa làm hết việc nhà, còn búp bê bí mật giúp cô hoàn thành công việc.',
      'Một hôm, mẹ kế sai Vasilisa đến nhà mụ phù thủy Baba Yaga để xin lửa. Baba Yaga giao cho cô những việc khó và định ăn thịt cô. Nhờ búp bê giúp, Vasilisa hoàn thành mọi việc và thoát khỏi mụ.',
      'Vasilisa trở về với ánh lửa thần, mẹ kế và hai chị độc ác bị trừng phạt. Sau đó, cô đến kinh thành, được nhà vua để ý và trở thành hoàng hậu. Câu chuyện ca ngợi lòng hiền lành, chăm chỉ và sự giúp đỡ thầm lặng.',
    ],
    'Mẹ hỏi bé: Búp bê đã giúp Vasilisa những gì?'),

  world('chim-lua', 'Chim lửa', 'Nga', 'Truyện dân gian Nga', 'Cổ tích thần kỳ', '6–10 tuổi',
    'Hoàng tử đi tìm chim lửa, trải qua nhiều thử thách và học được lòng dũng cảm.',
    [
      'Trong vườn cung điện có cây táo vàng. Mỗi đêm, một con chim lửa rực rỡ bay đến ăn táo. Nhà vua hứa thưởng lớn cho ai bắt được chim. Ba hoàng tử lần lượt thức canh, nhưng chỉ hoàng tử út nhìn thấy chim lửa và nhổ được một chiếc lông.',
      'Hoàng tử út lên đường tìm chim lửa. Chàng gặp chú ngựa thần, vượt qua nhiều xứ sở, gặp công chúa và phải hoàn thành những nhiệm vụ khó khăn. Nhờ lòng tốt và sự giúp đỡ của các con vật, chàng dần tiến gần mục tiêu.',
      'Cuối cùng, hoàng tử tìm được chim lửa, cứu công chúa và trở về trong vinh quang. Hai anh trai ganh tị tìm cách hại chàng nhưng bị vạch trần. Câu chuyện ca ngợi lòng dũng cảm, sự thật thà và tình cảm gia đình.',
    ],
    'Mẹ hỏi bé: Hoàng tử út đã vượt qua thử thách nhờ điều gì?'),

  world('ong-lao-danh-ca-va-ca-vang', 'Ông lão đánh cá và con cá vàng', 'Nga', 'Alexander Pushkin', 'Cổ tích', '6–10 tuổi',
    'Ông lão thả cá vàng, bà vợ tham lam đòi mãi, cuối cùng trở về cuộc sống cũ.',
    [
      'Ông lão đánh cá nghèo ra biển thả lưới. Ông bắt được một con cá vàng biết nói, xin ông thả về biển. Ông lão thương cá, thả nó đi mà không đòi gì. Về nhà, bà vợ mắng ông sao không xin một cái máng mới.',
      'Ông lão ra biển xin cá vàng. Cá vàng cho bà vợ máng mới, rồi nhà mới, rồi bà muốn làm quý bà, làm nữ hoàng. Cá vàng lần nào cũng đáp ứng, nhưng biển mỗi lúc một tối và dữ dội hơn.',
      'Cuối cùng bà vợ đòi làm nữ hoàng biển cả, bắt cá vàng hầu hạ. Cá vàng không trả lời, chỉ vẫy đuôi bơi đi. Ông lão trở về, thấy bà vợ ngồi bên túp lều cũ, chiếc máng cũng biến mất. Câu chuyện nhắc bé biết đủ và không tham lam.',
    ],
    'Mẹ hỏi bé: Vì sao bà vợ lại mất tất cả?'),

  world('snegurochka', 'Cô bé tuyết', 'Nga', 'Truyện dân gian Nga', 'Cổ tích', '5–9 tuổi',
    'Cô bé làm bằng tuyết sống cùng ông bà, mang lại niềm vui và bài học về mùa xuân.',
    [
      'Một ông bà lão hiếm muộn ao ước có con. Mùa đông, họ nặn một cô bé bằng tuyết. Bỗng cô bé sống dậy, xinh đẹp và ngoan ngoãn. Ông bà vui mừng đặt tên cô là Snegurochka, cô bé tuyết.',
      'Snegurochka sống hạnh phúc bên ông bà, giúp việc nhà và chơi với các bạn trong làng. Nhưng khi mùa xuân đến, thời tiết ấm dần, cô bé trở nên yếu ớt. Các bạn rủ cô đi chơi và nhảy qua đống lửa.',
      'Khi Snegurochka nhảy qua lửa, cô tan thành một làn hơi nước rồi biến thành đám mây nhỏ. Ông bà buồn nhưng hiểu rằng cô bé thuộc về mùa đông. Câu chuyện nhắc bé về sự tuần hoàn của thiên nhiên và niềm vui khi yêu thương.',
    ],
    'Mẹ hỏi bé: Vì sao cô bé tuyết không thể ở lại mùa hè?'),

  world('dong-mat-troi-tay-mat-trang', 'Đông mặt trời, Tây mặt trăng', 'Na Uy', 'Truyện dân gian Na Uy', 'Cổ tích', '6–10 tuổi',
    'Cô gái theo gấu trắng đến lâu đài, phá bỏ phép thuật và tìm lại người yêu.',
    [
      'Một con gấu trắng đến xin cô gái út về ở cùng mình. Gia đình nghèo nên cô đồng ý. Ban đêm, gấu trắng biến thành một hoàng tử, nhưng cô không được nhìn mặt chàng. Cô tò mò thắp nến, thấy chàng đẹp trai và làm nến nhỏ xuống.',
      'Phép thuật bị phá, hoàng tử biến mất và phải đến lâu đài của mụ phù thủy ở phía đông mặt trời, phía tây mặt trăng. Cô gái quyết tâm đi tìm chàng, hỏi đường bốn ngọn gió và vượt qua nhiều xứ sở.',
      'Cuối cùng, cô đến lâu đài phù thủy, dùng mưu trí đánh đổi và cứu được hoàng tử. Hai người trở về, phá bỏ lời nguyền. Câu chuyện ca ngợi tình yêu, lòng kiên trì và sự dũng cảm của cô gái.',
    ],
    'Mẹ hỏi bé: Cô gái đã tìm hoàng tử như thế nào?'),

  world('ba-chu-de-gruff', 'Ba chú dê Gruff', 'Na Uy', 'Truyện dân gian Na Uy', 'Cổ tích loài vật', '3–6 tuổi',
    'Ba chú dê lần lượt qua cầu, dùng trí thông minh để thoát khỏi con quái vật dưới gầm cầu.',
    [
      'Ba chú dê Gruff muốn qua cầu sang đồi cỏ non. Dưới cầu có một con quái vật to lớn chuyên ăn thịt những ai đi qua. Chú dê nhỏ nhất bước lên cầu trước.',
      'Quái vật đòi ăn thịt chú dê nhỏ. Chú nói: “Tôi bé quá, hãy đợi chú dê thứ hai to hơn.” Quái vật đồng ý. Chú dê thứ hai cũng nói như vậy và chỉ chú dê cả đang đến.',
      'Chú dê cả to khỏe bước lên cầu, húc quái vật rơi xuống sông. Ba chú dê cùng sang đồi ăn cỏ no nê. Câu chuyện nhắc bé biết dùng trí thông minh và sức mạnh đúng lúc.',
    ],
    'Mẹ hỏi bé: Ba chú dê đã phối hợp với nhau như thế nào?'),

  world('chang-trai-gio-bac', 'Chàng trai và gió Bắc', 'Na Uy', 'Truyện dân gian Na Uy', 'Cổ tích', '5–9 tuổi',
    'Gió Bắc lấy mất bột của chàng trai, chàng đến tận nhà gió để đòi lại và nhận được món quà.',
    [
      'Một chàng trai nghèo đi xay bột. Trên đường về, gió Bắc thổi mạnh làm bay hết bột. Chàng tức giận, quyết định đến tận nhà gió Bắc để đòi lại. Chàng đi mãi, qua núi cao và rừng sâu.',
      'Gió Bắc tiếp chàng, nhưng không có bột để trả. Thay vào đó, gió tặng chàng một chiếc khăn thần: khi mở ra, nó có thể cho ra bao nhiêu thức ăn tùy thích. Chàng vui vẻ mang về.',
      'Trên đường về, chàng gặp người đàn ông lừa lấy khăn. Chàng quay lại kể với gió Bắc. Gió tặng chàng một con dê thần và một cây gậy thần. Nhờ vậy, chàng lấy lại khăn, trừng trị kẻ gian và sống đầy đủ. Câu chuyện ca ngợi sự thật thà và lòng kiên trì.',
    ],
    'Mẹ hỏi bé: Chàng trai đã đòi lại công bằng như thế nào?'),

  world('nguoi-khong-trai-tim', 'Người khổng lồ không có trái tim', 'Na Uy', 'Truyện dân gian Na Uy', 'Cổ tích', '7–11 tuổi',
    'Người khổng lồ giấu trái tim ở nơi bí mật, chàng trai dũng cảm tìm ra và giải cứu công chúa.',
    [
      'Một người khổng lồ bắt công chúa về lâu đài. Hắn mạnh đến mức không vũ khí nào giết được vì trái tim hắn được giấu ở một nơi bí mật. Nhà vua hứa gả công chúa cho ai cứu được nàng.',
      'Một chàng trai dũng cảm nhận lời. Chàng kết bạn với các con vật, được chúng giúp đỡ. Chàng lần theo manh mối, vượt qua nhiều thử thách để tìm nơi giấu trái tim của người khổng lồ.',
      'Cuối cùng, chàng tìm thấy trái tim trong một quả trứng giấu trong con vịt, dưới giếng sâu. Chàng phá hủy trái tim, người khổng lồ gục ngã. Chàng cứu công chúa và kết hôn cùng nàng. Câu chuyện ca ngợi lòng dũng cảm và tình bạn.',
    ],
    'Mẹ hỏi bé: Chàng trai đã được các con vật giúp gì?'),

  world('aladdin', 'Aladdin và cây đèn thần', 'Ả Rập', 'Nghìn lẻ một đêm', 'Cổ tích', '6–10 tuổi',
    'Chàng Aladdin nghèo tìm được cây đèn thần, được thần đèn giúp đỡ và vượt qua hiểm nguy.',
    [
      'Aladdin là chàng trai nghèo sống với mẹ. Một pháp sư lạ mặt nhờ chàng xuống hang tìm cây đèn cũ, hứa sẽ cho chàng giàu có. Aladdin tìm được đèn nhưng bị pháp sư bỏ mặc trong hang.',
      'Aladdin vô tình cọ vào đèn, một vị thần hiện ra và nhận lời giúp chàng. Nhờ thần đèn, chàng có thức ăn, quần áo đẹp và cưới công chúa. Nhưng pháp sư quay lại, lừa lấy cây đèn và đưa công chúa đi.',
      'Aladdin dùng mưu trí lấy lại đèn, giải cứu công chúa và đánh bại pháp sư. Chàng sống hạnh phúc bên gia đình. Câu chuyện nhắc bé rằng trí thông minh và lòng tốt có thể giúp vượt qua khó khăn.',
    ],
    'Mẹ hỏi bé: Nếu có ba điều ước, con sẽ ước gì?'),

  world('ali-baba', 'Ali Baba và bốn mươi tên cướp', 'Ả Rập', 'Nghìn lẻ một đêm', 'Cổ tích', '7–11 tuổi',
    'Ali Baba phát hiện hang kho báu của bọn cướp và cùng người hầu thông minh bảo vệ gia đình.',
    [
      'Ali Baba nghèo đi đốn củi trong rừng, tình cờ nghe bọn cướp đọc câu thần chú “Vừng ơi, mở ra!” và cửa đá mở ra hang chứa đầy vàng bạc. Ali Baba lấy một ít rồi trở về nhà.',
      'Anh trai của Ali Baba biết chuyện, vào hang lấy nhiều của nhưng quên câu thần chú để ra nên bị bọn cướp giết. Bọn cướp tìm đến nhà Ali Baba để trả thù, nhưng cô hầu gái Morgiana thông minh đã phát hiện và ngăn chặn.',
      'Morgiana lần lượt phá tan âm mưu của bọn cướp, cuối cùng giết được tên đầu đàn. Ali Baba thoát nạn, chia của cải cho gia đình và sống bình an. Câu chuyện ca ngợi lòng trung thành và trí thông minh.',
    ],
    'Mẹ hỏi bé: Cô hầu Morgiana đã giúp Ali Baba như thế nào?'),

  world('sinbad', 'Thủy thủ Sinbad', 'Ả Rập', 'Nghìn lẻ một đêm', 'Cổ tích phiêu lưu', '7–11 tuổi',
    'Thủy thủ Sinbad trải qua bảy chuyến phiêu lưu kỳ lạ trên biển và học được nhiều bài học.',
    [
      'Sinbad là thủy thủ ham khám phá. Chuyến đầu tiên, tàu của ông ghé một hòn đảo lạ, hóa ra đó là lưng một con cá khổng lồ đang ngủ. Khi cá lặn xuống, tàu và thủy thủ gặp nạn, Sinbad may mắn thoát được.',
      'Trong những chuyến sau, ông gặp chim khổng lồ, đá nam châm hút tàu, vua khỉ, người khổng lồ và nhiều sinh vật kỳ lạ. Mỗi lần, Sinbad đều dùng trí thông minh và lòng dũng cảm để sinh tồn.',
      'Sau bảy chuyến phiêu lưu, Sinbad trở về quê hương giàu có và kể lại những câu chuyện kỳ thú. Câu chuyện khuyến khích bé tò mò khám phá thế giới nhưng luôn giữ bình tĩnh và biết ơn cuộc sống.',
    ],
    'Mẹ hỏi bé: Nếu đi phiêu lưu, con muốn mang theo gì?'),

  world('nguoi-danh-ca-va-than', 'Người đánh cá và thần linh', 'Ả Rập', 'Nghìn lẻ một đêm', 'Cổ tích', '6–10 tuổi',
    'Người đánh cá nghèo thả lưới và giải thoát vị thần bị giam trong chiếc bình.',
    [
      'Một người đánh cá nghèo thả lưới ba lần chỉ được rác và cá nhỏ. Lần thứ tư, ông kéo lên một chiếc bình đồng nặng. Ông mở nắp, một làn khói bay ra và biến thành vị thần khổng lồ.',
      'Vị thần nổi giận vì bị giam quá lâu, định giết ông. Người đánh cá bình tĩnh hỏi: “Làm sao một vị thần to lớn như ngài lại ở trong chiếc bình nhỏ này?” Vị thần liền biến thành khói chui vào bình để chứng minh.',
      'Người đánh cá nhanh tay đậy nắp bình, buộc vị thần phải hứa giúp ông. Vị thần đồng ý, chỉ cho ông một hồ nước có cá quý. Người đánh cá trở nên giàu có nhờ trí thông minh và sự bình tĩnh.',
    ],
    'Mẹ hỏi bé: Người đánh cá đã thắng vị thần nhờ điều gì?'),

  world('scheherazade', 'Nàng Scheherazade', 'Ả Rập', 'Nghìn lẻ một đêm', 'Truyện kể', '7–11 tuổi',
    'Nàng Scheherazade dùng những câu chuyện hay để cứu mình và mang lại bình yên cho vương quốc.',
    [
      'Nhà vua từng bị phản bội nên mất niềm tin, mỗi ngày cưới một cô gái rồi sáng hôm sau ra lệnh giết. Đất nước lo lắng. Scheherazade, con gái vị quan đại thần, xin tự nguyện vào cung.',
      'Đêm đầu tiên, nàng kể cho nhà vua nghe một câu chuyện hấp dẫn nhưng dừng lại ở chỗ gay cấn. Nhà vua tò mò muốn nghe tiếp nên giữ nàng lại đến đêm sau. Cứ thế, nàng kể hàng nghìn câu chuyện.',
      'Sau một nghìn lẻ một đêm, nhà vua hiểu ra sự trong sáng và lòng tốt của Scheherazade. Ông từ bỏ sự tàn nhẫn, yêu nàng và cùng nàng trị vì đất nước. Câu chuyện ca ngợi sức mạnh của lời kể và lòng bao dung.',
    ],
    'Mẹ hỏi bé: Vì sao nhà vua lại tha cho Scheherazade?'),

  world('con-ngua-biet-bay', 'Con ngựa biết bay', 'Ả Rập', 'Nghìn lẻ một đêm', 'Cổ tích', '6–10 tuổi',
    'Hoàng tử cưỡi con ngựa gỗ biết bay, phiêu lưu đến vương quốc xa và tìm được hạnh phúc.',
    [
      'Một nhà phát minh dâng lên vua một con ngựa gỗ có thể bay. Các quan không tin, nhưng hoàng tử tò mò cưỡi thử. Chàng vô tình bấm nút và con ngựa bay vút lên trời, đưa chàng đến một vương quốc xa lạ.',
      'Hoàng tử gặp công chúa xinh đẹp của vương quốc đó và hai người yêu nhau. Nhưng vua cha của công chúa muốn gả nàng cho người khác. Hoàng tử dùng con ngựa thần đưa công chúa trốn đi, trải qua nhiều hiểm nguy.',
      'Cuối cùng, hoàng tử trở về cung điện, giải thích mọi chuyện và được nhà vua chấp thuận. Chàng cưới công chúa, còn con ngựa gỗ trở thành kỷ vật kỳ diệu. Câu chuyện ca ngợi lòng dũng cảm và tình yêu chân thành.',
    ],
    'Mẹ hỏi bé: Con ngựa gỗ đã đưa hoàng tử đi đâu?'),

  world('cong-chua-kaguya', 'Công chúa Kaguya', 'Nhật Bản', 'Taketori Monogatari', 'Cổ tích', '6–10 tuổi',
    'Cô bé trong ống tre lớn lên xinh đẹp, từ chối mọi lời cầu hôn và trở về cung trăng.',
    [
      'Một ông lão đốn tre tìm thấy một cô bé nhỏ xíu trong ống tre. Ông mang về nuôi, đặt tên là Kaguya. Cô lớn lên xinh đẹp lạ thường, tỏa sáng như ánh trăng, khiến nhiều chàng trai đến cầu hôn.',
      'Kaguya từ chối tất cả, kể cả hoàng tử. Nàng giao cho những người cầu hôn những nhiệm vụ khó khăn để thử lòng. Không ai hoàn thành được. Nàng buồn vì biết mình không thuộc về mặt đất.',
      'Một đêm, người từ cung trăng đến đón Kaguya về. Nàng để lại cho ông bà lão chiếc áo và lá thư cảm ơn rồi bay lên trời. Ông bà buồn nhưng tự hào vì đã yêu thương nàng. Câu chuyện nhắc bé về lòng biết ơn và sự chia ly.',
    ],
    'Mẹ hỏi bé: Vì sao Kaguya phải trở về cung trăng?'),

  world('momotaro', 'Momotaro – Cậu bé quả đào', 'Nhật Bản', 'Truyện dân gian Nhật', 'Cổ tích', '4–8 tuổi',
    'Cậu bé sinh ra từ quả đào cùng các bạn vật nuôi đánh bại quỷ dữ, mang bình yên về làng.',
    [
      'Một bà lão nhặt được quả đào to trôi trên sông. Khi bổ ra, một cậu bé kháu khỉnh hiện ra. Ông bà đặt tên là Momotaro, nghĩa là cậu bé quả đào, và nuôi nấng cậu.',
      'Lớn lên, Momotaro nghe nói bọn quỷ trên đảo xa quấy phá dân làng. Cậu xin phép ông bà lên đường. Dọc đường, cậu kết bạn với chó, khỉ và chim trĩ bằng những chiếc bánh bao.',
      'Cả nhóm đến đảo quỷ, dùng trí thông minh và sức mạnh đánh bại quỷ, lấy lại kho báu cho dân làng. Momotaro trở về trong niềm vui. Câu chuyện ca ngợi lòng dũng cảm, tình bạn và tình yêu quê hương.',
    ],
    'Mẹ hỏi bé: Momotaro đã kết bạn với những ai?'),

  world('urashima-taro', 'Urashima Taro', 'Nhật Bản', 'Truyện dân gian Nhật', 'Cổ tích', '5–9 tuổi',
    'Ngư dân Urashima cứu rùa biển, được mời xuống thủy cung và trở về sau nhiều năm.',
    [
      'Urashima Taro là ngư dân hiền lành. Một hôm, cậu thấy đám trẻ đang trêu một con rùa biển, bèn cứu rùa và thả về biển. Vài ngày sau, rùa quay lại cảm ơn và mời cậu xuống thủy cung.',
      'Dưới thủy cung, công chúa rùa tiếp đón cậu nồng hậu. Cậu ở đó vui vẻ một thời gian, nhưng rồi nhớ nhà và xin trở về. Công chúa tặng cậu một chiếc hộp nhỏ và dặn không được mở ra.',
      'Khi về, Urashima thấy làng đã đổi khác, người thân không còn. Cậu mở chiếc hộp, lập tức biến thành ông lão. Câu chuyện nhắc bé về sự trôi chảy của thời gian và hãy trân trọng hiện tại.',
    ],
    'Mẹ hỏi bé: Vì sao Urashima không nên mở chiếc hộp?'),

  world('cau-be-mot-tac', 'Cậu bé một tấc', 'Nhật Bản', 'Truyện dân gian Nhật', 'Cổ tích', '4–8 tuổi',
    'Cậu bé chỉ cao một tấc nhưng dũng cảm, dùng kim làm kiếm và giúp dân làng.',
    [
      'Một đôi vợ chồng hiếm muộn ước có con. Họ sinh được một cậu bé nhỏ xíu như ngón tay, nên gọi là Issun-boshi, cậu bé một tấc. Dù nhỏ, cậu rất nhanh nhẹn và thông minh.',
      'Lớn lên, cậu xin lên kinh đô tìm việc. Cậu lấy kim làm kiếm, thìa làm thuyền và rời nhà. Trên đường, cậu gặp một con quỷ to lớn. Quỷ nuốt cậu vào bụng, nhưng cậu dùng kim chọc khiến quỷ đau đớn nhả ra.',
      'Quỷ bỏ chạy, đánh rơi chiếc búa thần ước gì được nấy. Issun-boshi nhặt búa, ước mình cao lớn. Cậu trở thành một chàng trai khỏe mạnh và sống hạnh phúc. Câu chuyện nhắc bé rằng thân hình nhỏ không cản trở lòng dũng cảm.',
    ],
    'Mẹ hỏi bé: Issun-boshi đã thắng con quỷ như thế nào?'),

  world('seu-tra-on', 'Sếu trả ơn', 'Nhật Bản', 'Truyện dân gian Nhật', 'Cổ tích', '5–9 tuổi',
    'Chàng trai cứu một con sếu, sau đó cô gái bí ẩn đến dệt vải quý để trả ơn.',
    [
      'Một chàng trai nghèo cứu một con sếu bị mắc bẫy. Ít lâu sau, một cô gái xinh đẹp đến xin ở nhờ. Cô khéo léo, hiền lành và giúp chàng làm việc nhà. Hai người dần yêu nhau và nên vợ chồng.',
      'Cô gái dệt những tấm vải tuyệt đẹp để chàng mang bán. Nhờ vậy, cuộc sống của họ trở nên đầy đủ. Cô dặn chàng tuyệt đối không được nhìn vào phòng dệt khi cô đang làm việc.',
      'Một lần tò mò, chàng mở cửa và thấy một con sếu đang nhổ lông mình để dệt vải. Cô gái chính là con sếu năm xưa trả ơn. Bí mật bị lộ, cô buộc phải bay đi. Chàng ân hận nhưng mãi biết ơn tấm lòng của sếu.',
    ],
    'Mẹ hỏi bé: Vì sao cô gái phải rời đi?'),

  world('cay-but-than', 'Cây bút thần', 'Trung Quốc', 'Truyện dân gian Trung Hoa', 'Cổ tích', '5–9 tuổi',
    'Cậu bé nghèo Mã Lương được cây bút thần, dùng bút vẽ điều tốt đẹp giúp người nghèo.',
    [
      'Mã Lương là cậu bé nghèo nhưng rất thích vẽ. Cậu vẽ trên đất, trên lá, trên tường vì không có giấy bút. Một đêm, ông tiên hiện ra tặng cậu một cây bút thần và dặn chỉ dùng để giúp người tốt.',
      'Mã Lương vẽ chim, chim bay; vẽ cá, cá bơi; vẽ cái cày, nông dân có cày để làm ruộng. Tiếng lành đồn xa, tên địa chủ tham lam bắt cậu về vẽ vàng bạc. Mã Lương không chịu, bị giam lại.',
      'Cậu dùng bút vẽ cửa chạy trốn, rồi vẽ thuyền cho dân nghèo. Tên địa chủ đuổi theo, Mã Lương vẽ sóng lớn nhấn chìm thuyền của hắn. Cậu trở về giúp dân làng. Câu chuyện ca ngợi tài năng dùng vào việc thiện.',
    ],
    'Mẹ hỏi bé: Nếu có cây bút thần, con sẽ vẽ gì để giúp mọi người?'),

  world('nguu-lang-chuc-nu', 'Ngưu Lang Chức Nữ', 'Trung Quốc', 'Truyền thuyết Trung Hoa', 'Truyền thuyết', '5–9 tuổi',
    'Chàng chăn trâu và nàng dệt vải yêu nhau, bị chia cách bởi dải Ngân Hà và gặp nhau mỗi năm một lần.',
    [
      'Ngưu Lang là chàng chăn trâu hiền lành, Chức Nữ là nàng tiên dệt vải khéo léo trên trời. Hai người gặp nhau, yêu nhau và cùng về sống trên mặt đất, sinh được hai đứa con.',
      'Vua trời tức giận vì Chức Nữ bỏ việc dệt vải, sai thiên binh bắt nàng về trời. Ngưu Lang đuổi theo, nhưng Ngọc Hoàng vạch một dải Ngân Hà ngăn cách hai người.',
      'Cảm động trước tình yêu của họ, chim chóc mỗi năm một lần bắc cầu Ô Thước để hai người gặp nhau vào ngày 7 tháng 7 âm lịch. Câu chuyện giải thích tục lệ ngày Thất Tịch và ca ngợi tình yêu thủy chung.',
    ],
    'Mẹ hỏi bé: Vì sao Ngưu Lang và Chức Nữ chỉ gặp nhau mỗi năm một lần?'),

  world('hang-nga', 'Hằng Nga lên cung trăng', 'Trung Quốc', 'Truyền thuyết Trung Hoa', 'Truyền thuyết', '5–9 tuổi',
    'Nàng Hằng Nga uống thuốc tiên, bay lên cung trăng và trở thành biểu tượng của Tết Trung Thu.',
    [
      'Ngày xưa, trên trời có mười mặt trời chiếu nóng khiến mặt đất khô hạn. Hậu Nghệ bắn rơi chín mặt trời, cứu muôn loài. Ông được thưởng thuốc tiên, uống vào sẽ bay lên trời.',
      'Hậu Nghệ không nỡ xa vợ là Hằng Nga nên cất thuốc đi. Một hôm, khi Hậu Nghệ vắng nhà, Hằng Nga tò mò uống thử thuốc và bỗng nhẹ bẫng, bay lên cung trăng. Nàng ân hận nhưng không thể trở lại.',
      'Hậu Nghệ nhớ vợ, mỗi năm vào ngày rằm tháng Tám lại bày bánh trái dưới trăng để tưởng nhớ. Từ đó, Tết Trung Thu là dịp đoàn viên, ngắm trăng và nhớ đến nàng Hằng Nga.',
    ],
    'Mẹ hỏi bé: Tết Trung Thu mình thường làm gì cùng gia đình?'),

  world('bach-xa', 'Bạch Xà truyện', 'Trung Quốc', 'Truyền thuyết dân gian', 'Truyền thuyết', '7–11 tuổi',
    'Nàng rắn trắng tu luyện thành người, kết duyên cùng chàng thư sinh và trải qua nhiều thử thách.',
    [
      'Bạch Xà và Thanh Xà là hai nàng rắn tu luyện lâu năm, hóa thành người. Bạch Xà gặp chàng thư sinh Hứa Tiên bên hồ Tây, hai người yêu nhau và kết duyên vợ chồng, mở hiệu thuốc giúp dân.',
      'Một pháp sư tên Pháp Hải cho rằng yêu quái không thể sống cùng người, bèn tìm cách chia rẽ họ. Ông giam Bạch Xà dưới tháp Lôi Phong. Hứa Tiên đau khổ, một lòng chờ vợ.',
      'Nhờ tình yêu và lòng kiên trì của Hứa Tiên, cùng sự giúp đỡ của Thanh Xà, Bạch Xà cuối cùng được giải thoát. Câu chuyện ca ngợi tình yêu vượt qua định kiến và sự thủy chung.',
    ],
    'Mẹ hỏi bé: Vì sao Pháp Hải muốn chia rẽ Bạch Xà và Hứa Tiên?'),

  world('sim-cheong', 'Sim Cheong', 'Hàn Quốc', 'Truyện dân gian Hàn Quốc', 'Cổ tích', '6–10 tuổi',
    'Cô gái hiếu thảo Sim Cheong bán mình cho thủy thần để chữa mắt cho cha và được đền đáp.',
    [
      'Sim Cheong sống với cha mù. Cô bé hiếu thảo, ngày ngày chăm sóc cha. Một hôm, cha cô nghe nói nếu dâng lễ vật quý cho thủy thần thì mắt sẽ sáng lại. Sim Cheong quyết định bán mình cho thương nhân để lấy tiền chữa mắt cho cha.',
      'Thuyền chở Sim Cheong ra biển, cô nhảy xuống làm lễ tế thủy thần. Nhưng thủy thần cảm động trước lòng hiếu thảo, đưa cô vào cung điện dưới nước và giúp cô trở lại thành người.',
      'Sim Cheong trở về trong hình dáng một nàng công chúa. Nhà vua nghe chuyện cảm động, cưới cô làm hoàng hậu. Cô mở tiệc mời những người mù, trong đó có cha mình, và cha cô bỗng sáng mắt. Câu chuyện ca ngợi lòng hiếu thảo.',
    ],
    'Mẹ hỏi bé: Sim Cheong đã làm gì cho cha?'),

  world('heungbu-va-nolbu', 'Heungbu và Nolbu', 'Hàn Quốc', 'Truyện dân gian Hàn Quốc', 'Cổ tích', '5–9 tuổi',
    'Hai anh em một tốt bụng, một tham lam; lòng tốt của Heungbu được đền đáp.',
    [
      'Heungbu và Nolbu là hai anh em. Nolbu tham lam chiếm hết gia tài, đuổi Heungbu ra ngoài. Heungbu nghèo nhưng hiền lành, sống cùng vợ con trong túp lều nhỏ.',
      'Một hôm, Heungbu cứu một con én bị gãy chân, băng bó và chăm sóc. Mùa xuân sau, én trở lại mang theo một hạt bầu. Heungbu trồng hạt bầu, quả bầu mọc ra và bên trong đầy vàng bạc, thức ăn.',
      'Nolbu thấy vậy, bắt én làm gãy chân rồi băng lại để mong có bầu thần. Nhưng quả bầu của hắn chứa đầy quỷ dữ và rác, trừng phạt tính tham lam. Heungbu tha thứ cho anh. Câu chuyện khuyên sống hiền lành, không tham lam.',
    ],
    'Mẹ hỏi bé: Vì sao quả bầu của Nolbu khác quả bầu của Heungbu?'),

  world('khi-va-ca-sau', 'Con khỉ và con cá sấu', 'Ấn Độ', 'Panchatantra', 'Ngụ ngôn', '5–9 tuổi',
    'Chú khỉ thông minh thoát khỏi âm mưu của cá sấu nhờ bình tĩnh và nhanh trí.',
    [
      'Một chú khỉ sống trên cây sung bên bờ sông, kết bạn với một con cá sấu. Ngày ngày, khỉ hái quả cho cá sấu mang về. Vợ cá sấu nghe chuyện, thèm ăn tim khỉ nên bảo chồng mời khỉ về nhà chơi.',
      'Cá sấu chở khỉ qua sông, đến giữa dòng mới nói thật là muốn lấy tim khỉ cho vợ. Khỉ bình tĩnh nói: “Sao bạn không nói sớm? Tim tôi để trên cây rồi.”',
      'Cá sấu quay lại đưa khỉ về cây. Khỉ lập tức leo lên cao, không bao giờ tin cá sấu nữa. Câu chuyện nhắc bé phải bình tĩnh, thông minh khi gặp nguy hiểm và cẩn trọng với bạn xấu.',
    ],
    'Mẹ hỏi bé: Khỉ đã thoát nạn bằng cách nào?'),

  world('tho-tren-cung-trang', 'Chú thỏ trên cung trăng', 'Ấn Độ', 'Truyện Jataka', 'Ngụ ngôn', '4–8 tuổi',
    'Chú thỏ tốt bụng sẵn sàng chia sẻ tất cả và được khắc hình trên cung trăng.',
    [
      'Ngày xưa, một chú thỏ sống trong rừng cùng khỉ, cáo và rùa. Bốn bạn thân nhau và luôn giúp đỡ mọi người. Một hôm, một vị thần giả làm người nghèo đến xin thức ăn.',
      'Khỉ hái quả, cáo bắt cá, rùa tìm rau, còn thỏ chỉ có cỏ. Thỏ nghĩ mình không có gì quý để cho, bèn nói: “Tôi sẽ hiến cả thân mình cho ngài.” Nói xong, thỏ nhảy vào đống lửa.',
      'Vị thần cảm động, dập tắt lửa và khen lòng tốt của thỏ. Ông vẽ hình thỏ lên mặt trăng để mọi người nhớ đến tấm lòng sẵn sàng chia sẻ. Câu chuyện nhắc bé về lòng tốt và sự hy sinh.',
    ],
    'Mẹ hỏi bé: Vì sao hình chú thỏ lại ở trên cung trăng?'),

  world('voi-va-sau-nguoi-mu', 'Voi và sáu người mù', 'Ấn Độ', 'Truyện dân gian Ấn Độ', 'Ngụ ngôn', '5–9 tuổi',
    'Sáu người mù cùng sờ voi nhưng mỗi người mô tả một khác, dạy về việc nhìn sự vật từ nhiều phía.',
    [
      'Có sáu người mù sống trong một ngôi làng. Một hôm, dân làng dắt một con voi đến cho họ sờ thử. Mỗi người sờ vào một bộ phận khác nhau của con voi.',
      'Người sờ vòi nói voi giống con rắn. Người sờ tai nói voi giống cái quạt. Người sờ chân nói voi giống cột nhà. Người sờ đuôi nói voi giống sợi dây. Mỗi người đều tin mình đúng và cãi nhau.',
      'Một người hiểu biết giải thích: “Mỗi người chỉ sờ một phần của con voi, nên mỗi người nói đúng một phần, nhưng chưa ai thấy cả con voi.” Câu chuyện nhắc bé biết lắng nghe và nhìn sự việc từ nhiều góc độ.',
    ],
    'Mẹ hỏi bé: Vì sao mỗi người mù lại mô tả con voi khác nhau?'),

  world('anansi-va-noi-thong-thai', 'Anansi và nồi thông thái', 'Ghana', 'Truyện dân gian Akan', 'Cổ tích loài vật', '4–8 tuổi',
    'Chú nhện Anansi muốn giữ khôn ngoan cho riêng mình nhưng học được rằng chia sẻ mới là khôn ngoan.',
    [
      'Ngày xưa, muôn loài đều đến hỏi thần bầu trời những điều khôn ngoan. Thần đựng tất cả sự khôn ngoan vào một chiếc nồi và trao cho nhện Anansi. Anansi định giấu nồi trên ngọn cây cao để giữ riêng.',
      'Anansi buộc nồi trước bụng rồi trèo cây, nhưng nồi cứ đung đưa và cản đường. Nhện con thấy vậy nói: “Cha thử buộc nồi sau lưng xem, dễ trèo hơn đấy ạ!” Anansi làm theo và trèo lên dễ dàng.',
      'Anansi chợt hiểu: sự khôn ngoan không thể giữ riêng, vì ngay cả nhện con cũng có điều hay để dạy. Anansi mở nồi, chia sự khôn ngoan cho muôn loài. Câu chuyện nhắc bé biết lắng nghe và chia sẻ hiểu biết.',
    ],
    'Mẹ hỏi bé: Vì sao Anansi không nên giữ khôn ngoan cho riêng mình?'),

  world('tho-va-su-tu', 'Chú thỏ và sư tử', 'Nam Phi', 'Truyện dân gian châu Phi', 'Cổ tích loài vật', '4–8 tuổi',
    'Chú thỏ nhỏ dùng trí thông minh để thoát khỏi sư tử hung dữ và cứu các bạn trong rừng.',
    [
      'Một con sư tử hung dữ bắt muôn loài trong rừng mỗi ngày phải nộp một con vật cho nó ăn. Các bạn rất sợ. Chú thỏ nhỏ xung phong đến gặp sư tử và hứa sẽ dẫn một con mồi ngon hơn.',
      'Thỏ dẫn sư tử đến một cái giếng sâu, nói rằng có một con sư tử khác đang giữ mồi dưới đó. Sư tử nhìn xuống, thấy bóng mình trong nước liền gầm lên và nhảy xuống giếng.',
      'Sư tử mắc kẹt dưới giếng, muôn loài được yên ổn. Các bạn cảm ơn thỏ. Câu chuyện nhắc bé rằng trí thông minh có thể thắng sức mạnh, và sự dũng cảm cần đi cùng bình tĩnh.',
    ],
    'Mẹ hỏi bé: Chú thỏ đã dùng trí thông minh như thế nào?'),

  world('mat-troi-mat-trang', 'Vì sao mặt trời và mặt trăng sống trên trời', 'Nigeria', 'Truyện dân gian Yoruba', 'Sự tích', '4–8 tuổi',
    'Câu chuyện giải thích vì sao mặt trời và mặt trăng lại ở trên bầu trời.',
    [
      'Ngày xưa, mặt trời và mặt trăng sống chung với con người dưới đất. Mặt trời rất nóng, còn mặt trăng dịu mát. Nước là bạn của cả hai và thường đến thăm nhà họ.',
      'Một hôm, nước đến chơi nhưng nhà của mặt trời và mặt trăng quá nhỏ, không đủ chỗ cho nước và họ hàng nhà nước. Nước bèn khuyên họ xây một ngôi nhà lớn hơn.',
      'Mặt trời và mặt trăng xây nhà mãi vẫn không đủ chỗ. Cuối cùng, họ quyết định bay lên bầu trời, nơi rộng rãi và mát mẻ. Từ đó, mặt trời chiếu sáng ban ngày, mặt trăng chiếu sáng ban đêm, cùng nhau canh giữ bầu trời.',
    ],
    'Mẹ hỏi bé: Vì sao mặt trời và mặt trăng phải lên trời?'),

  world('huyen-thoai-ngo', 'Huyền thoại ngô', 'Maya', 'Truyền thuyết Maya', 'Truyền thuyết', '6–10 tuổi',
    'Người Maya tin rằng con người được tạo ra từ bột ngô, món quà quý của thiên nhiên.',
    [
      'Thuở xa xưa, các vị thần muốn tạo ra con người. Họ thử nặn con người từ đất sét nhưng đất sét bị mưa làm tan chảy. Họ thử làm từ gỗ nhưng con người bằng gỗ cứng nhắc, không biết cảm ơn.',
      'Các vị thần tìm thấy những hạt ngô vàng trên núi. Họ giã ngô thành bột, nhào với nước và nặn nên những người đầu tiên. Những người bằng ngô có đôi tay khéo léo, biết cảm nhận và biết yêu thương.',
      'Từ đó, ngô trở thành món ăn quan trọng của người Maya. Mỗi mùa thu hoạch, họ tạ ơn thiên nhiên vì đã ban cho hạt ngô quý. Câu chuyện nhắc bé biết ơn những món ăn và công sức người trồng.',
    ],
    'Mẹ hỏi bé: Con biết ơn ai vì những bữa ăn trong ngày?'),

  world('chim-quetzal', 'Truyền thuyết chim Quetzal', 'Guatemala', 'Truyền thuyết Maya', 'Truyền thuyết', '6–10 tuổi',
    'Chú chim Quetzal xinh đẹp gắn với tình yêu tự do và ký ức của người dân Guatemala.',
    [
      'Ngày xưa, ở vùng rừng núi Guatemala có một chú chim Quetzal với bộ lông xanh đỏ rực rỡ. Chim hót hay đến mức ai nghe cũng say mê. Một vị vua muốn bắt chim nhốt vào lồng vàng để giữ tiếng hót bên mình.',
      'Chim Quetzal bị nhốt, không còn hót, chỉ nằm im và buồn bã. Vị vua thấy vậy hiểu rằng chim chỉ hót khi được tự do. Ông ra lệnh thả chim về rừng. Vừa được thả, chim liền cất tiếng hót vang.',
      'Từ đó, chim Quetzal trở thành biểu tượng của tự do. Người dân yêu quý và bảo vệ loài chim này. Câu chuyện nhắc bé rằng tự do rất quý, cần tôn trọng đời sống của muôn loài.',
    ],
    'Mẹ hỏi bé: Vì sao chim Quetzal không hót khi bị nhốt?'),

  world('rainbow-serpent', 'Rắn Cầu Vồng', 'Úc', 'Truyền thuyết thổ dân Úc', 'Truyền thuyết', '5–9 tuổi',
    'Rắn Cầu Vồng trong truyền thuyết Úc tạo ra sông núi và luôn nhắc con người giữ gìn thiên nhiên.',
    [
      'Từ thuở trái đất còn hoang sơ, một con Rắn Cầu Vồng khổng lồ uốn mình qua đất đai. Thân rắn tạo thành những dòng sông, còn những chỗ rắn nằm xuống tạo thành đồi núi.',
      'Rắn Cầu Vồng còn dạy con người cách tìm nước, cách trồng cây và sống hòa hợp với thiên nhiên. Người ta nói rằng khi rắn di chuyển, ánh sáng bảy màu của nó tạo nên cầu vồng.',
      'Truyền thuyết dặn con cháu phải bảo vệ sông hồ, cây cối và các loài vật. Nếu làm tổn hại thiên nhiên, Rắn Cầu Vồng sẽ buồn. Câu chuyện nhắc bé yêu và giữ gìn môi trường sống.',
    ],
    'Mẹ hỏi bé: Chúng ta có thể làm gì để bảo vệ thiên nhiên?'),

  world('coyote-va-sao', 'Coyote và những ngôi sao', 'Bắc Mỹ', 'Truyền thuyết bản địa Bắc Mỹ', 'Truyền thuyết', '5–9 tuổi',
    'Chú Coyote tinh nghịch mang những ngôi sao lên trời, tạo nên bầu trời đêm lấp lánh.',
    [
      'Ngày xưa, bầu trời đêm chỉ tối đen, không có ngôi sao nào. Một chú Coyote tò mò và tinh nghịch tìm thấy một chiếc túi chứa đầy những viên sáng lấp lánh. Chú liền mở ra xem.',
      'Những viên sáng bay vọt lên trời, tỏa sáng như những ngôi sao. Coyote vội vàng đuổi theo, nhưng càng chạy, những viên sáng càng bay cao. Chúng tản ra khắp bầu trời, tạo thành chòm sao.',
      'Từ đêm ấy, bầu trời có sao lấp lánh. Coyote ngồi nhìn và thấy mình đã làm được một điều đẹp dù không cố ý. Câu chuyện nhắc bé rằng đôi khi những điều tình cờ cũng mang lại vẻ đẹp cho thế giới.',
    ],
    'Mẹ hỏi bé: Con thấy chòm sao nào đẹp nhất trên bầu trời?'),

  world('pinocchio', 'Pinocchio', 'Ý', 'Carlo Collodi', 'Cổ tích', '6–10 tuổi',
    'Chú búp bê gỗ biết nói ước được thành người, học bài học về trung thực và lòng dũng cảm.',
    [
      'Bác thợ mộc Gepetto làm một chú búp bê gỗ và đặt tên là Pinocchio. Chú búp bê bỗng biết nói và chạy nhảy. Bà tiên hứa nếu Pinocchio ngoan, trung thực thì sẽ biến thành người thật.',
      'Pinocchio ham chơi, hay bỏ học và nói dối. Mỗi lần nói dối, mũi chú dài ra. Chú bị lừa đến xứ sở đồ chơi, biến thành con lừa, rồi bị nuốt vào bụng cá khổng lồ. Trong bụng cá, chú gặp lại bác Gepetto.',
      'Pinocchio ân hận, hứa sửa lỗi và tự nguyện chăm sóc bác Gepetto. Cảm động trước tấm lòng tốt của chú, bà tiên biến Pinocchio thành một cậu bé thật. Câu chuyện nhắc bé về trung thực, hiếu thảo và trách nhiệm.',
    ],
    'Mẹ hỏi bé: Vì sao mũi Pinocchio lại dài ra?'),
];

function withFullText(story) {
  const full = FULL_STORIES[story.id];
  if (!full || !full.text) return story;
  return {
    ...story,
    fullText: full.text,
    fullTitle: full.title,
    sourceUrl: full.source,
    source: 'Toàn văn · truyencotich.top',
  };
}

export const MOM_STORIES = [
  ...APP_FOLKTALES,
  ...VN_NEW,
  ...WORLD,
].map(withFullText);
