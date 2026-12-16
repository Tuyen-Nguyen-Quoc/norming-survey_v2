// ROUND 2: every text raters see. Edit the Vietnamese freely, but keep the quotes,
// the commas at the ends of lines, the HTML tags (<p>, <strong>...) and anything in
// curly brackets, such as {n}, {max}, {min} or {sec}: the survey fills those in.
const TEXTS = {
  pageTitle: 'Khảo sát đánh giá từ vựng',

  // ---------- Welcome page ----------
  welcomeTitle: 'Khảo sát đánh giá từ vựng Trung - Việt - Anh',
  
  // Replace the two bracketed paragraphs with your approved study information and consent text.
   studyInfoHtml: `
    <p><b>Tên nghiên cứu</b>: Sự đồng kích hoạt ngôn ngữ ở những người sử dụng ba ngôn ngữ Việt - Anh – Trung</p>
    <p><b>Mục đích</b>: Nghiên cứu tìm hiểu cách người học cả tiếng Anh và tiếng Trung nhận biết và xử lý từ vựng của ba ngôn ngữ. Khảo sát này thu thập đánh giá của bạn về một số từ tiếng Trung, tiếng Việt và tiếng Anh; kết quả được dùng để chọn từ cho các thí nghiệm tiếp theo.
    <p><b>Bạn sẽ làm gì</b>:</p>
<p>1. Đánh giá mức độ <b>quen thuộc</b> của từng từ (thang điểm 1–7).</p>
<p>2. Đánh giá mức độ <b>cụ thể / trừu tượng</b> của từng từ (thang điểm 1-7).</p>
<p>2. Đánh giá mức độ <b>giống nhau</b> về âm và về nghĩa giữa các cặp từ <b>tiếng Việt – tiếng Trung</b>.</p>
<p>3. Đánh giá mức độ <b>giống nhau</b> về nghĩa giữa các cặp từ <b>tiếng Anh – tiếng Trung</b>.</p>
    <p>Không có câu trả lời đúng hay sai. Bạn có thể tạm dừng và quay lại bằng chính đường link này.</p>
    <p>Quyền lợi: <b>Khoản tiền 60,000đ</b>. Bạn cũng góp phần giúp hiểu rõ hơn việc học nhiều ngoại ngữ.</p>
    <p>Rủi ro: Nghiên cứu không có rủi ro đáng kể. Bạn có thể thấy hơi mệt vì phải tập trung khá lâu, vì vậy hãy nghỉ giữa các phần nếu cần.
</p>
    <p><b>Đồng ý tham gia</b></p>
<p>Khi đánh dấu vào ô đồng ý ở cuối trang, bạn xác nhận rằng:</p>
<p>1. Bạn đã đọc và hiểu các thông tin về nghiên cứu ở trên.</p>
<p>2. Bạn từ đủ 18 tuổi trở lên.</p>
<p>3. Bạn tham gia hoàn toàn tự nguyện và có thể dừng bất cứ lúc nào mà không cần nêu lý do.</p>
<p>4. Bạn đồng ý để nhóm nghiên cứu sử dụng câu trả lời của mình cho mục đích nghiên cứu, theo cam kết bảo mật dưới đây.</p>
  `,

  durationText: 'Thời gian dự kiến: khoảng 60–65 phút, có giờ nghỉ ở giữa.',
  deviceAdviceText: 'Bạn nên làm khảo sát trên máy tính xách tay, ở nơi yên tĩnh. Nếu phải dừng giữa chừng, bạn có thể mở lại đúng đường link này trên cùng thiết bị và trình duyệt để làm tiếp từ chỗ đã dừng.',

  participantHeading: 'Thông tin người tham gia',

  confidentialityHtml: `
    <p>Thông tin cá nhân mà bạn cung cấp dưới đây (họ và tên, mã số sinh viên, email, số điện thoại) sẽ được giữ bí mật nghiêm ngặt và chỉ được sử dụng cho mục đích nghiên cứu. Thông tin này được lưu riêng, tách biệt với các câu trả lời của bạn. Chỉ nhóm nghiên cứu được tiếp cận thông tin của bạn, và thông tin sẽ không được chia sẻ với bất kỳ bên nào khác. Kết quả nghiên cứu chỉ được công bố dưới dạng tổng hợp, không nêu danh tính người tham gia.</p>
    <p>Việc tham gia là hoàn toàn tự nguyện: bạn có thể dừng bất cứ lúc nào mà không cần nêu lý do, và có thể yêu cầu xóa dữ liệu của mình bằng cách liên hệ nhóm nghiên cứu.</p>
    <p>Thông tin cá nhân sẽ được xóa khi không còn cần thiết cho nghiên cứu.</p>
    <p>Nếu có thắc mắc, vui lòng liên hệ:</p>
    <p>Thầy Nguyễn Quốc Tuyển, tuyen.nq@ou.edu.vn</p>
    <p>Cô Hoàng Diễm Phúc, phuc.hd@ou.edu.vn.</p>
  `,

  idLabel: 'Mã người tham gia (do nghiên cứu viên cung cấp, ví dụ: R07)',
  idError: 'Vui lòng nhập mã người tham gia (chỉ gồm chữ và số, ví dụ: R07).',
  fields: {
    full_name: { label: 'Họ và tên', error: 'Vui lòng nhập họ và tên.' },
    student_id: { label: 'Mã số sinh viên', error: 'Vui lòng nhập mã số sinh viên.' },
    email: { label: 'Email', error: 'Email chưa đúng định dạng (ví dụ: ten@example.com).' },
    phone: { label: 'Số điện thoại', error: 'Số điện thoại chưa đúng (gồm 10 chữ số, bắt đầu bằng số 0).' },
  },
  consentLabel: 'Tôi đã đọc các thông tin trên và đồng ý tham gia nghiên cứu.',
  consentError: 'Vui lòng đánh dấu vào ô đồng ý để bắt đầu.',
  startButton: 'Bắt đầu',

  // ---------- Shared ----------
  continueButton: 'Tiếp tục',
  beginButton: 'Bắt đầu',
  practiceTag: 'Luyện tập',
  langName: { zh: 'tiếng Trung', vi: 'tiếng Việt', en: 'tiếng Anh' },
  langLabel: { zh: 'Tiếng Trung', vi: 'Tiếng Việt', en: 'Tiếng Anh' },
  taskLabel: {
    familiarity: 'Phần 1/4 · Độ quen thuộc',
    concreteness: 'Phần 2/4 · Cụ thể hay trừu tượng',
    similarity: 'Phần 3/4 · Tiếng Việt – tiếng Trung',
    meaning_en: 'Phần 4/4 · Tiếng Anh – tiếng Trung',
  },
  blockIntroTitle: 'Khối {n}/3: Từ {lang}',
  blockIntroText: 'Khối này bắt đầu với 2 từ luyện tập.',
  practiceDoneTitle: 'Hết phần luyện tập',
  practiceDoneWords: 'Bây giờ là phần chính của khối này, gồm {n} từ.',
  practiceDonePairs: 'Bây giờ là phần chính, gồm {n} cặp từ.',
  blockBreakTitle: 'Xong khối {n}/3',
  blockBreakText: 'Hãy nghỉ một chút nếu cần, rồi bấm Tiếp tục.',

  // ---------- Part 1: familiarity ----------
  famIntroTitle: 'Phần 1: Độ quen thuộc của từ',
  famIntroHtml:
    '<p>Bạn sẽ thấy lần lượt từng từ, chia thành ba khối: từ tiếng Trung, từ tiếng Việt và từ tiếng Anh.</p>' +
    '<p>Với mỗi từ, hãy cho biết <strong>từ đó quen thuộc với bạn đến mức nào</strong>, từ ' +
    '<strong>1 = Tôi không biết từ này</strong> đến <strong>7 = Rất quen thuộc</strong> ' +
    '(bạn gặp hoặc dùng từ này rất thường xuyên).</p>' +
    '<p>Hãy trả lời nhanh, theo cảm nhận đầu tiên, và đừng tra từ điển. Hãy đọc kỹ từng màn hình.</p>' +
    '<p>Bạn có thể bấm chuột hoặc dùng các phím số 1–7. Mỗi khối bắt đầu với 2 từ luyện tập.</p>',
  famQuestion: 'Từ này quen thuộc với bạn đến mức nào?',
  famLow: 'Tôi không biết từ này',
  famHigh: 'Rất quen thuộc',

  // ---------- Part 2: concreteness ----------
  concIntroTitle: 'Phần 2: Từ cụ thể hay trừu tượng?',
  concIntroHtml:
    '<p>Có những từ chỉ những thứ mà bạn có thể trực tiếp nhìn thấy, nghe thấy, sờ, ngửi hoặc nếm được, ' +
    'ví dụ <em>cái bàn</em>, <em>quả chuối</em>, <em>tiếng chuông</em>. Đó là những từ <strong>cụ thể</strong>.</p>' +
    '<p>Có những từ chỉ những điều không thể cảm nhận trực tiếp bằng các giác quan, mà ta chỉ hiểu được qua ' +
    'ngôn ngữ, ví dụ <em>ý tưởng</em>, <em>sự công bằng</em>. Đó là những từ <strong>trừu tượng</strong>. ' +
    'Nhiều từ nằm ở khoảng giữa.</p>' +
    '<p>Với mỗi từ, hãy cho biết theo bạn <strong>nghĩa của từ đó cụ thể hay trừu tượng đến mức nào</strong>, từ ' +
    '<strong>1 = Rất trừu tượng</strong> đến <strong>7 = Rất cụ thể</strong>. Hãy đánh giá nghĩa của từ, ' +
    'chứ không phải việc bạn quen với từ đó đến đâu.</p>' +
    '<p>Phần này cũng có ba khối (tiếng Trung, tiếng Việt, tiếng Anh), và bạn sẽ gặp lại các từ của Phần 1. ' +
    'Nếu bạn không biết một từ, hãy bấm <strong>Tôi không biết từ này</strong>.</p>' +
    '<p>Mỗi khối bắt đầu với 2 từ luyện tập. Bạn có thể dùng các phím số 1–7.</p>',
  concQuestion: 'Nghĩa của từ này cụ thể hay trừu tượng?',
  concLow: 'Rất trừu tượng',
  concHigh: 'Rất cụ thể',
  concDkn: 'Tôi không biết từ này',

  // ---------- Breaks ----------
  breakTitle: 'Nghỉ giải lao',
  breakAfterFamText: 'Bạn đã hoàn thành Phần 1. Hãy nghỉ ít nhất {min} phút: đứng dậy, uống nước, nhìn ra xa.',
  breakAfterConcText: 'Bạn đã hoàn thành Phần 2. Hãy nghỉ ít nhất {min} phút trước khi làm hai phần cuối.',
  breakCountdown: 'Bạn có thể tiếp tục sau {sec} giây.',
  breakReady: 'Khi sẵn sàng, hãy bấm Tiếp tục.',
  breakLongerNote: 'Nếu cần nghỉ lâu hơn, bạn có thể đóng trang, rồi mở lại đúng đường link này trên cùng thiết bị và trình duyệt để làm tiếp.',
  shortBreakTitle: 'Nghỉ ngắn',
  shortBreakText: 'Bạn đã hoàn thành Phần 3. Hãy nghỉ một chút nếu cần, rồi bấm Tiếp tục để làm phần cuối.',

  // ---------- Part 3: Vietnamese-Chinese ----------
  simIntroTitle: 'Phần 3: Tiếng Việt – tiếng Trung',
  simIntroHtml:
    '<p>Mỗi màn hình có một từ tiếng Việt (bên trái) và từ tiếng Trung tương ứng (bên phải). ' +
    'Hãy trả lời hai câu hỏi:</p>' +
    '<ol><li><strong>Hai từ này phát âm giống nhau đến mức nào?</strong> Từ 1 = Hoàn toàn không giống ' +
    'đến 7 = Gần như giống hệt. Hãy đọc thầm từ tiếng Trung theo cách bạn vẫn phát âm nó.</li>' +
    '<li><strong>Nghĩa của hai từ này giống nhau đến mức nào?</strong> Từ 1 = Hoàn toàn khác ' +
    'đến 7 = Giống hệt nhau.</li></ol>' +
    '<p>Nếu bạn không biết từ tiếng Trung, hãy bấm <strong>Tôi không biết từ tiếng Trung này</strong>: ' +
    'cả hai câu hỏi được bỏ qua và bạn chuyển sang cặp từ tiếp theo.</p>' +
    '<p>Nếu bạn chọn từ 1 đến {max} ở câu hỏi về nghĩa, một ô sẽ hiện ra để bạn ghi từ tiếng Việt mà bạn ' +
    'thấy sát nghĩa hơn (không bắt buộc).</p>' +
    '<p>Các phím số 1–7 trả lời câu hỏi đang được tô sáng. Phần này bắt đầu với 2 cặp từ luyện tập.</p>',
  soundQuestion: 'Hai từ này phát âm giống nhau đến mức nào?',
  soundLow: 'Hoàn toàn không giống',
  soundHigh: 'Gần như giống hệt',
  meaningQuestion: 'Nghĩa của hai từ này giống nhau đến mức nào?',
  meaningLow: 'Hoàn toàn khác',
  meaningHigh: 'Giống hệt nhau',
  simDkn: 'Tôi không biết từ tiếng Trung này',
  suggestVi: 'Theo bạn, từ tiếng Việt nào sát nghĩa với từ tiếng Trung này hơn? (không bắt buộc)',
  needSound: 'Hãy trả lời cả câu hỏi về cách phát âm.',

  // ---------- Part 4: English-Chinese ----------
  enIntroTitle: 'Phần 4: Tiếng Anh – tiếng Trung',
  enIntroHtml:
    '<p>Mỗi màn hình có một từ tiếng Anh (bên trái) và một từ tiếng Trung (bên phải). Hãy cho biết ' +
    '<strong>nghĩa của hai từ này giống nhau đến mức nào</strong>, từ 1 = Hoàn toàn khác đến ' +
    '7 = Giống hệt nhau.</p>' +
    '<p>Nếu bạn không biết một trong hai từ, hãy bấm <strong>Tôi không biết một trong hai từ này</strong>.</p>' +
    '<p>Nếu bạn chọn từ 1 đến {max}, một ô sẽ hiện ra để bạn ghi từ tiếng Anh mà bạn thấy sát nghĩa hơn ' +
    '(không bắt buộc).</p>' +
    '<p>Phần này bắt đầu với 2 cặp từ luyện tập.</p>',
  enDkn: 'Tôi không biết một trong hai từ này',
  suggestEn: 'Theo bạn, từ tiếng Anh nào sát nghĩa với từ tiếng Trung này hơn? (không bắt buộc)',

  suggestPlaceholder: 'Nhập một từ, hoặc để trống',

  // ---------- Instructed attention checks ----------
  checkSingle: 'Câu kiểm tra: hãy chọn số {n}.',
  checkPairVZ: 'Câu kiểm tra: ở câu hỏi về cách phát âm, hãy chọn số {sound}; ở câu hỏi về nghĩa, hãy chọn số {meaning}.',

  // ---------- End ----------
  endTitle: 'Bạn đã làm xong tất cả các phần!',
  endText: 'Bạn có gặp vấn đề gì khi làm khảo sát không? Nếu có, hãy ghi lại ở đây (không bắt buộc).',
  endPlaceholder: 'Ví dụ: một từ hiển thị lỗi, một câu hỏi khó hiểu…',
  endButton: 'Gửi và hoàn thành',
  savingTitle: 'Đang lưu câu trả lời…',
  savingText: 'Vui lòng chờ một chút và không đóng trang này.',
  doneTitle: 'Cảm ơn bạn!',
  doneText: 'Tất cả câu trả lời của bạn đã được lưu. Bạn có thể đóng trang này.',
  failTitle: 'Chưa lưu được câu trả lời',
  // Replace [email nghiên cứu viên].
  failHtml:
    '<p>Kết nối với nơi lưu dữ liệu đang gặp sự cố. Khảo sát vẫn đang tự động thử gửi lại, vì vậy hãy giữ ' +
    'trang này mở và kiểm tra kết nối mạng.</p>' +
    '<p>Nếu sau vài phút vẫn không được, hãy bấm nút bên dưới để tải câu trả lời của bạn về máy, rồi gửi tệp ' +
    'đó qua email cho nghiên cứu viên: [email nghiên cứu viên].</p>',
  downloadButton: 'Tải câu trả lời của tôi',
  retryNotice: 'Mất kết nối: câu trả lời được lưu tạm trên máy này và sẽ tự động được gửi lại.',

  // ---------- Problems ----------
  notReadyTitle: 'Khảo sát chưa sẵn sàng',
  notReadyText: 'Khảo sát này chưa được kết nối với nơi lưu dữ liệu. Vui lòng báo cho nghiên cứu viên.',
  loadErrorTitle: 'Không tải được khảo sát',
  loadErrorText: 'Vui lòng kiểm tra kết nối mạng rồi tải lại trang.',

  // ---------- Badges (testing only) ----------
  testBadge: 'CHẾ ĐỘ THỬ: dữ liệu được đánh dấu là thử nghiệm',
  mockBadge: 'CHẾ ĐỘ MÔ PHỎNG: không gửi dữ liệu (chỉ để kiểm tra trên máy)',
  mockDownload: 'Tải dữ liệu mô phỏng (JSON)',
};
