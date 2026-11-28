import { Semester } from '../../types';

export const semester1: Semester = {
  id: 'sem-1',
  code: 'S1',
  title: 'الفصل الأول: التأصيل الشرعي والأسس الحوسبية',
  titleEn: 'Semester 1: Islamic Foundations & Computational Core',
  description: 'يتناول هذا الفصل بناء القواعد المنهجية لعلوم القرآن والحديث والفقه واللغة في تلاقيها مع تقنيات الذكاء الاصطناعي.',
  subjects: [
    {
      id: 's1-quran-ai',
      semesterId: 'sem-1',
      code: 'SDI-101',
      title: 'تطبيقات الذكاء الاصطناعي في علوم القرآن',
      titleEn: 'AI Applications in Quranic Sciences',
      description: 'دراسة مناهج تحليل النص القرآني، والإعجاز الاجتماعي والعلمي، وشبكات علوم القرآن باستخدام خوارزميات التعلم الآلي ونماذج اللغة الطبيعية.',
      professor: 'د . أسامة الروكي',
      professorTitle: 'أستاذ التعليم العالي بكلية الشريعة والقانون',
      credits: 5,
      lessons: [
        {
          id: 'l-quran-1',
          subjectId: 's1-quran-ai',
          order: 1,
          title: 'الإعجاز الاجتماعي في القرآن الكريم',
          titleEn: 'Social Inimitability in the Holy Quran',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'يتناول الدرس نظرية الإعجاز الاجتماعي في القرآن الكريم وتحليل التشريعات الأسرية والمدنية بمنهجية تحليل البيانات الاجتماعية والذكاء الاصطناعي.',
          sections: [
            {
              id: 'sec-q1-1',
              title: 'مفهوم الإعجاز الاجتماعي في الرؤية الإسلامية',
              body: 'يقصد بالإعجاز الاجتماعي دلالة القرآن التشريعية والقيمية على حفظ النظام البشري وحمايته من التفكك، وتأسيس شبكة أمان تكافلية سبقت النظريات السوسيولوجية الحديثة بقرون عديدة.',
              type: 'text'
            },
            {
              id: 'sec-q1-2',
              title: 'مقارنة بين النظم الوضعية والنظام القرآني في التماسك الأسري',
              body: 'جدول تحليلي يبين المعايير التي عالجها القرآن الكريم بالمقارنة مع المؤشرات الإحصائية المعاصرة.',
              type: 'table',
              tableData: {
                headers: ['المجال التشريعي', 'المقاربة القرآنية', 'تطبيق الحوسبة والذكاء الاصطناعي'],
                rows: [
                  ['الأحوال الشخصية', 'المودة والرحمة وميثاق غليظ', 'نمذجة استقرار العلاقات الأسرية وتحليل مؤشرات الخلاف'],
                  ['التكافل المالي', 'الزكاة والصدقات ونفي كنز المال', 'خوارزميات توزيع الموارد ومحاربة الفقر الرقمي'],
                  ['حفظ الكليات الخمس', 'حفظ النفس والعقل والنسل والمال والدين', 'تحليل المخاطر الأخلاقية والاجتماعية في المنصات الرقمية']
                ]
              }
            },
            {
              id: 'sec-q1-3',
              title: 'اقتباس تأصيلي من كلام أهل العلم',
              body: 'إن القرآن الكريم لم يكتفِ بإصلاح الفرد، بل بنى شبكة اجتماعية متكاملة تتسق مع سنن العمران البشري.',
              type: 'quote',
              quoteAuthor: 'الإمام محمد الطاهر بن عاشور - مقاصد الشريعة الإسلامية'
            }
          ],
          pdfs: [
            {
              id: 'pdf-q1',
              lessonId: 'l-quran-1',
              title: 'ورقة بحثية: الإعجاز الاجتماعي وأدوات الاستكشاف المعرفي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              author: 'فاطمة الزهراء أمغار',
              size: '2.4 MB',
              pageCount: 28
            }
          ],
          videos: [
            {
              id: 'vid-q1',
              lessonId: 'l-quran-1',
              title: 'محاضرة تأصيلية: الإعجاز الاجتماعي للقرآن الكريم والتقنيات الرقمية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '32:15',
              speaker: 'د . أسامة الروكي',
              thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
            }
          ],
          audios: [
            {
              id: 'aud-q1',
              lessonId: 'l-quran-1',
              title: 'تسجيل صوتي: مدخل إلى الإعجاز الاجتماعي والتحليل الحوسبي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '28:40',
              speaker: 'د . أسامة الروكي',
              description: 'محاضرة مسموعة تشرح بالتفصيل أصول الإعجاز الاجتماعي وضوابط قراءته رقمياً.'
            }
          ],
          quiz: [
            {
              id: 'qz-q1-1',
              question: 'ما هي الركيزة الكبرى للإعجاز الاجتماعي في القرآن الكريم؟',
              options: ['تأسيس منظومة تشريعية وقيمية شاملة تحفظ تماسك المجتمع', 'مجرد التنبؤ بوقائع تاريخية سابقة', 'الصياغة الشعرية المجردة', 'حصر الأحكام في جانب العبادات الفردية'],
              correctAnswer: 0,
              explanation: 'الإعجاز الاجتماعي يتجلى في القدرة الفذة للتشريع القرآني على إقامة مجتمع متكافل وعادل متوازن في كل أبعاده.'
            }
          ]
        },
        {
          id: 'l-quran-2',
          subjectId: 's1-quran-ai',
          order: 2,
          title: 'شجرة علوم القرآن',
          titleEn: 'The Quranic Sciences Knowledge Tree',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 40,
          summary: 'إعادة هيكلة فروع علوم القرآن (المكي والمدني، أسباب النزول، الناسخ والمنسوخ، الوجوه والنظائر) كأنطولوجيا معرفية رقمية (Knowledge Graph).',
          sections: [
            {
              id: 'sec-q2-1',
              title: 'الأنطولوجيا المعرفية لعلوم القرآن',
              body: 'يقدم هذا الدرس خرائط رقمية شجرية تربط ما يزيد عن 80 نوعاً من أنواع علوم القرآن المذكورة في كتاب الإتقان للسيوطي والبرهان للزركشي في نسق رقمي تفاعلي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-q2',
              lessonId: 'l-quran-2',
              title: 'مخطط شجرة علوم القرآن والروابط الحاسوبية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              author: 'يوسف الإدريسي',
              size: '4.1 MB',
              pageCount: 35
            }
          ],
          videos: [
            {
              id: 'vid-q2',
              lessonId: 'l-quran-2',
              title: 'بناء شجرة المعرفة لعلوم القرآن بواسطة الذكاء الاصطناعي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '28:40',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-q2',
              lessonId: 'l-quran-2',
              title: 'المحاضرة الصوتية: هيكلة شجرة علوم القرآن ومفاهيمها الكبرى',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '31:20',
              speaker: 'د . أسامة الروكي',
              description: 'بيان تصنيف علوم القرآن وكيفية تحويلها إلى عقد وعلاقات بيانية معرفية.'
            }
          ]
        },
        {
          id: 'l-quran-3',
          subjectId: 's1-quran-ai',
          order: 3,
          title: 'الإعجاز العلمي في القرآن الكريم',
          titleEn: 'Scientific Inimitability in the Quran',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'الضوابط المنهجية للتفسير العلمي وتوظيف التقنيات الذكية في التحقق من الحقائق العلمية دون تمحل أو خروج عن قواعد لسان العرب.',
          sections: [
            {
              id: 'sec-q3-1',
              title: 'ضوابط التفسير العلمي في عصر الثورة الرقمية',
              body: 'لا يجوز تحميل الآيات ما لا تحتمله من النظريات العلمية المتغيرة، بل يجب الالتزام بلسان العرب المعهود وقت النزول، واستخدام أدوات الذكاء الاصطناعي لرصد دلالات المفردات في سياقاتها.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-q3',
              lessonId: 'l-quran-3',
              title: 'دليل ضوابط التفسير العلمي واستخدام الأدوات الحاسوبية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              author: 'هاجر التازي',
              size: '1.9 MB',
              pageCount: 22
            }
          ],
          videos: [
            {
              id: 'vid-q3',
              lessonId: 'l-quran-3',
              title: 'محاضرة: مناهج التفسير العلمي واستعمال أدوات التحقق الرقمية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '35:20',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-q3',
              lessonId: 'l-quran-3',
              title: 'شرح صوتي: الضوابط الأصولية واللغوية للتفسير العلمي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '26:15',
              speaker: 'د . أسامة الروكي'
            }
          ]
        },
        {
          id: 'l-quran-4',
          subjectId: 's1-quran-ai',
          order: 4,
          title: 'ملخصات علوم القرآن الكريم',
          titleEn: 'Summaries of Quranic Sciences',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'استعراض التلخيص الآلي لنصوص علوم التنزيل وتدريب نماذج اللغة الكبيرة على الإيجاز غير المخل بالمصطلحات الشرعية.',
          sections: [
            {
              id: 'sec-q4-1',
              title: 'التلخيص الآلي للنصوص التراثية',
              body: 'تقنيات التلخيص الاستخراجي (Extractive) والتلخيص التوليدي (Abstractive) المطبق على كتب التفسير ومصادر علوم القرآن مع حفظ سلامة المتن والأمانة العلمية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-q4',
              lessonId: 'l-quran-4',
              title: 'ملخصات شاملة ومكثفة في علوم التنزيل',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              author: 'حمزة العلمي',
              size: '3.2 MB',
              pageCount: 40
            }
          ],
          videos: [
            {
              id: 'vid-q4',
              lessonId: 'l-quran-4',
              title: 'ورشة: التلخيص الذكي للنصوص التفسيرية التراثية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '29:45',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-q4',
              lessonId: 'l-quran-4',
              title: 'تسجيل صوتي: منهج التلخيص الرقمي لعلوم القرآن',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '24:50',
              speaker: 'د . أسامة الروكي'
            }
          ]
        }
      ]
    },
    {
      id: 's1-nlp-proofreading',
      semesterId: 'sem-1',
      code: 'SDI-102',
      title: 'توظيف الذكاء الاصطناعي في التدقيق اللغوي',
      titleEn: 'AI in Linguistic Proofreading & Grammar Verification',
      description: 'استخدام خوارزميات المعالجة الآلية للغات الطبيعية (NLP) في ضبط النصوص الشرعية نحوياً وصرفياً وإملائياً ودلالياً.',
      professor: 'د . أحمد السعيدي',
      professorTitle: 'أستاذ اللسانيات الحاسوبية واللغة العربية',
      credits: 5,
      lessons: [
        {
          id: 'l-nlp-1',
          subjectId: 's1-nlp-proofreading',
          order: 1,
          title: 'دروس النحو والمعالجة الآلية',
          titleEn: 'Arabic Syntax & Automated Grammar Parsing',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'نماذج الإعراب الآلي (POS Tagging) وSyntactic Treebanks وتطبيقها على نصوص الفقه والحديث.',
          sections: [
            {
              id: 'sec-nlp1-1',
              title: 'الربط بين قواعد النحو العربي وقواعد البيانات البنيوية',
              body: 'تفكيك الجملة العربية إلى مسند ومسند إليه وفضلات، وكيفية تمثيل العلاقات الإعرابية في خوارزميات Dependency Parsing.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-nlp1',
              lessonId: 'l-nlp-1',
              title: 'مذكرة القواعد النحوية والخوارزميات الإعرابية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.8 MB',
              pageCount: 30
            }
          ],
          videos: [
            {
              id: 'vid-nlp1',
              lessonId: 'l-nlp-1',
              title: 'محاضرة النحو الحاسوبي وتقنيات المعالجة الآلية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '33:10',
              speaker: 'د . أحمد السعيدي'
            }
          ],
          audios: [
            {
              id: 'aud-nlp1',
              lessonId: 'l-nlp-1',
              title: 'محاضرة صوتية: أسس النحو العربي وتحديات الإعراب الآلي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '30:15',
              speaker: 'د . أحمد السعيدي'
            }
          ]
        },
        {
          id: 'l-nlp-2',
          subjectId: 's1-nlp-proofreading',
          order: 2,
          title: 'مقدمات في التدقيق اللغوي',
          titleEn: 'Foundations of Linguistic Proofreading',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 40,
          summary: 'الفرق بين التدقيق الإملائي الصرفي، والتدقيق النحوي، والتدقيق الأسلوبي الدلالي للنصوص القانونية والشرعية.',
          sections: [
            {
              id: 'sec-nlp2-1',
              title: 'مستويات التدقيق اللغوي الأربعة',
              body: 'المستوى الهجائي، المستوى الصرفي (الأوزان)، المستوى التركيبي (النحو)، والمستوى البلاغي التداولي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-nlp2',
              lessonId: 'l-nlp-2',
              title: 'دليل مهارات المدقق اللغوي للنصوص الشرعية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '1.7 MB',
              pageCount: 18
            }
          ],
          videos: [
            {
              id: 'vid-nlp2',
              lessonId: 'l-nlp-2',
              title: 'مقدمات في التدقيق اللغوي المحوسب للنصوص الأكاديمية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '27:40',
              speaker: 'د . أحمد السعيدي'
            }
          ],
          audios: [
            {
              id: 'aud-nlp2',
              lessonId: 'l-nlp-2',
              title: 'شرح صوتي: معايير التدقيق اللغوي في النوازل والوثائق',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '22:40',
              speaker: 'د . أحمد السعيدي'
            }
          ]
        },
        {
          id: 'l-nlp-3',
          subjectId: 's1-nlp-proofreading',
          order: 3,
          title: 'منصات التدقيق اللغوي',
          titleEn: 'Digital Proofreading Platforms & Tools',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'دراسة ومقارنة لأبرز المنصات والمكتبات: قلَم (Qalam)، مشكول، كامِل، Camel-Tools ومحركات تصحيح الأخطاء الذكية.',
          sections: [
            {
              id: 'sec-nlp3-1',
              title: 'تقييم كفاءة المنصات في المصطلحات الفقهية',
              body: 'معظم المنصات التجارية مدربة على نصوص إعلامية عامة، مما يقتضي بناء قواميس مخصصة (Custom Lexicons) للمصطلحات الفقهية كـ "المغارسة" و"السلم" و"الاستصناع".',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-nlp3',
              lessonId: 'l-nlp-3',
              title: 'دراسة مقارنة لأداء منصات التدقيق الآلي للغة العربية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.1 MB',
              pageCount: 32
            }
          ],
          videos: [
            {
              id: 'vid-nlp3',
              lessonId: 'l-nlp-3',
              title: 'تطبيقات عملية على منصات التدقيق اللغوي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '31:50',
              speaker: 'د . أحمد السعيدي'
            }
          ],
          audios: [
            {
              id: 'aud-nlp3',
              lessonId: 'l-nlp-3',
              title: 'تسجيل صوتي: كيفية تطويع منصات NLP للمصطلح الفقهي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '25:10',
              speaker: 'د . أحمد السعيدي'
            }
          ]
        }
      ]
    },
    {
      id: 's1-fiqh-usul-ai',
      semesterId: 'sem-1',
      code: 'SDI-103',
      title: 'علم الفقه وأصوله والذكاء الاصطناعي',
      titleEn: 'Fiqh, Usul al-Fiqh & Artificial Intelligence',
      description: 'بناء الخرائط المفاهيمية لمصطلحات الفقه، وتتبع نشأة علم الفقه وأصوله، ومحاكاة الاستدلال الأصولي عبر الأنظمة الخبيرة.',
      professor: 'د . إسحاق العمراني',
      professorTitle: 'أستاذ الفقه المقارن وأصول الفقه',
      credits: 5,
      lessons: [
        {
          id: 'l-fu-1',
          subjectId: 's1-fiqh-usul-ai',
          order: 1,
          title: 'الخريطة المفاهيمية لمصطلحات الفقه',
          titleEn: 'Conceptual Mapping of Fiqh Terminology',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'تحويل شبكة المصطلحات الفقهية (الواجب، المندوب، الحرام، الشرط، السبب، المانع) إلى خريطة مفاهيمية وعلائقية رقمية.',
          sections: [
            {
              id: 'sec-fu1-1',
              title: 'الأنطولوجيا الفقهية',
              body: 'بناء شجرة العلاقات الهرمية بين الأحكام التكليفية والوضعية لتمكين الأنظمة الذكية من فهم البنية التشريعية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fu1',
              lessonId: 'l-fu-1',
              title: 'الخريطة المفاهيمية الشاملة لمصطلحات الفقه الإسلامي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.5 MB',
              pageCount: 36
            }
          ],
          videos: [
            {
              id: 'vid-fu1',
              lessonId: 'l-fu-1',
              title: 'محاضرة: الخرائط المفاهيمية وبناء الأنظمة الفقهية الخبيرة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '38:15',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-fu1',
              lessonId: 'l-fu-1',
              title: 'محاضرة صوتية: تمثيل المصطلحات الفقهية كأنطولوجيا حاسوبية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '34:20',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        },
        {
          id: 'l-fu-2',
          subjectId: 's1-fiqh-usul-ai',
          order: 2,
          title: 'نشأة علم الفقه',
          titleEn: 'Genesis & Evolution of Fiqh',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'أطوار التشريع الإسلامي من عصر النبوة والصحابة إلى عصر المذاهب الفقهية، وتوثيق المسارات التاريخية عبر الرسوم البيانية الزمنية.',
          sections: [
            {
              id: 'sec-fu2-1',
              title: 'التطور التاريخي للاجتهاد الفقهي',
              body: 'بيان مراحل عصر التأسيس، عصر كبار التابعين، عصر تدوين المذاهب الأربعة، والاستقرار المذهبي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fu2',
              lessonId: 'l-fu-2',
              title: 'المسار التاريخي لنشأة المدارس الفقهية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.6 MB',
              pageCount: 26
            }
          ],
          videos: [
            {
              id: 'vid-fu2',
              lessonId: 'l-fu-2',
              title: 'تاريخ الفقه الإسلامي ومناهج الفقهاء الكبار',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '34:20',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-fu2',
              lessonId: 'l-fu-2',
              title: 'تسجيل صوتي: نشأة الفقه وتوثيقه الرقمي الزمني',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:40',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        },
        {
          id: 'l-fu-3',
          subjectId: 's1-fiqh-usul-ai',
          order: 3,
          title: 'نشأة علم أصول الفقه',
          titleEn: 'Origins of Usul al-Fiqh',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'كتاب الرسالة للإمام الشافعي، تدوين قواعد الاستنباط، وتأصيل المنطق الأصولي وعلاقته بالمنطق الصوري الحديث.',
          sections: [
            {
              id: 'sec-fu3-1',
              title: 'قواعد أصول الفقه كخوارزميات استدلال',
              body: 'دراسة القياس الأصولي (الأصل، الفرع، العلة، الحكم) كبنية خوارزمية تمثيلية تحاكي أنظمة Case-Based Reasoning المعاصرة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fu3',
              lessonId: 'l-fu-3',
              title: 'نشأة علم أصول الفقه والمنطق القياسي الصوري',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.4 MB',
              pageCount: 34
            }
          ],
          videos: [
            {
              id: 'vid-fu3',
              lessonId: 'l-fu-3',
              title: 'محاضرة في نشأة علم الأصول ومحاكاة الاستدلال الآلي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '36:45',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-fu3',
              lessonId: 'l-fu-3',
              title: 'شرح صوتي: منهج الشافعي في الرسالة والقياس كخوارزمية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '32:50',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        },
        {
          id: 'l-fu-4',
          subjectId: 's1-fiqh-usul-ai',
          order: 4,
          title: 'مصطلحات أساسية في الفقه والأصول',
          titleEn: 'Core Terminology in Fiqh & Usul',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 40,
          summary: 'المعاجم الأصولية والفقهية (التعريفات للجرجاني، الكليات للكفوي، معجم لغة الفقهاء) وتحويلها إلى قواميس رقمية قابلة للبحث الدلالي.',
          sections: [
            {
              id: 'sec-fu4-1',
              title: 'التدقيق الدلالي للمصطلحات الشرعية',
              body: 'التمييز بين الدلالة اللغوية والدلالة العرفية والدلالة الشرعية الخاصة في بيئات الاستعلام الآلي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fu4',
              lessonId: 'l-fu-4',
              title: 'معجم المصطلحات الأصولية والفقهية الرقمي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.8 MB',
              pageCount: 42
            }
          ],
          videos: [
            {
              id: 'vid-fu4',
              lessonId: 'l-fu-4',
              title: 'شرح المعاجم الفقهية وضبط معانيها بالحوسبة الدلالية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '30:10',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-fu4',
              lessonId: 'l-fu-4',
              title: 'تسجيل صوتي: شبكة المصطلحات الأصولية وضبط الدلالات',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '27:15',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        }
      ]
    },
    {
      id: 's1-hadith-computation',
      semesterId: 'sem-1',
      code: 'SDI-104',
      title: 'علوم الحديث النبوي والحوسبة',
      titleEn: 'Hadith Sciences & Computational Analytics',
      description: 'دراسة قواعد البيانات الحديثية، أسانيد الرواة، وعلم مصطلح الحديث ونقده عبر الشبكات البيانية والذكاء الاصطناعي.',
      professor: 'د . عبد الكريم خلفي',
      professorTitle: 'أستاذ التعليم العالي بكلية الشريعة والقانون - أيت ملول',
      credits: 5,
      lessons: [
        {
          id: 'l-hd-1',
          subjectId: 's1-hadith-computation',
          order: 1,
          title: 'المدخل لدراسة الحديث النبوي',
          titleEn: 'Introduction to Hadith Studies',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'تعريف السنة، مكانتها في التشريع، أقسام الخبر (متواتر وآحاد)، وتأسيس المنهج النقدي في التوثيق التاريخي عند المسلمين.',
          sections: [
            {
              id: 'sec-hd1-1',
              title: 'منهجية المحدثين في التوثيق',
              body: 'الجمع بين نقد السند (الرواة والاتصال) ونقد المتن (العلل والشذوذ) باعتباره أقدم وأدق نظام توثيق تاريخي علمي في الحضارة الإنسانية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hd1',
              lessonId: 'l-hd-1',
              title: 'المدخل الشامل لعلوم الحديث ومناهج المحدثين',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.1 MB',
              pageCount: 38
            }
          ],
          videos: [
            {
              id: 'vid-hd1',
              lessonId: 'l-hd-1',
              title: 'محاضرة: المدخل لعلوم الحديث في عصر الرقمنة والذكاء الاصطناعي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '35:40',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hd1',
              lessonId: 'l-hd-1',
              title: 'محاضرة صوتية: المنهج النقدي لعلوم الحديث في ضوء التوثيق الحوسبي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '35:10',
              speaker: 'د . عبد الكريم خلفي',
              description: 'محاضرة تأصيلية قيمة للأستاذ المشرف الدكتور عبد الكريم خلفي حول ركائز نقد الحديث وروافده الرقمية.'
            }
          ]
        },
        {
          id: 'l-hd-2',
          subjectId: 's1-hadith-computation',
          order: 2,
          title: 'تاريخ علوم الحديث',
          titleEn: 'History of Hadith Transmission & Recording',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'مراحل تدوين السنة: الحفظ الشفوي، الصحف المبكرة، تدوين الزهري، والمصنفات الكبرى (الموطأ، الصحاح، السنن، المسانيد).',
          sections: [
            {
              id: 'sec-hd2-1',
              title: 'أطوار التدوين والرقمنة',
              body: 'كيفية تحول المخطوطات الحديثية إلى كتب مطبوعة ثم إلى مستودعات رقمية ضخمة مثل الشاملة وجامع خادم الحرمين.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hd2',
              lessonId: 'l-hd-2',
              title: 'تاريخ تدوين الحديث والمصنفات الكبرى',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.9 MB',
              pageCount: 29
            }
          ],
          videos: [
            {
              id: 'vid-hd2',
              lessonId: 'l-hd-2',
              title: 'تاريخ تدوين السنة النبوية الشريفة وأطواره التاريخية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '32:15',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hd2',
              lessonId: 'l-hd-2',
              title: 'شرح صوتي: أطوار تدوين الحديث وأثرها في قواعد البيانات',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '28:30',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        },
        {
          id: 'l-hd-3',
          subjectId: 's1-hadith-computation',
          order: 3,
          title: 'قواعد البيانات الحديثية',
          titleEn: 'Hadith Relational & Graph Databases',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'هندسة قواعد البيانات العلائقية وشبكات الرواة (Graph Databases مثل Neo4j) لتمثيل سلاسل الإسناد ورصد طرق الحديث.',
          sections: [
            {
              id: 'sec-hd3-1',
              title: 'نمذجة شبكات الرواة والطبقات',
              body: 'تمثيل الراوي كعقدة (Node) ورواية الحديث كحافة موجّهة (Directed Edge) مع ترميز درجة الضبط والعدالة لكل راوٍ.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hd3',
              lessonId: 'l-hd-3',
              title: 'دليل تصميم قواعد البيانات الحديثية ونظم الرسوم البيانية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.2 MB',
              pageCount: 44
            }
          ],
          videos: [
            {
              id: 'vid-hd3',
              lessonId: 'l-hd-3',
              title: 'بناء قواعد البيانات الحديثية وتطبيقات Graph Database',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '37:50',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hd3',
              lessonId: 'l-hd-3',
              title: 'تسجيل صوتي: هندسة أسانيد الرواة بالشبكات البيانية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '33:45',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        },
        {
          id: 'l-hd-4',
          subjectId: 's1-hadith-computation',
          order: 4,
          title: 'علم مصطلح الحديث',
          titleEn: 'Hadith Terminology & Classification',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'الصحيح، الحسن، الضعيف، المرسل، المنقطع، المعضل، الشاذ، والمنكر؛ وتعريف شروط القبول كشروط خوارزمية دقيقة.',
          sections: [
            {
              id: 'sec-hd4-1',
              title: 'شروط الحديث الصحيح الخمسة كمعايير تحقق',
              body: 'اتصال السند، عدالة الرواة، ضبط الرواة، انتفاء الشذوذ، وانتفاء العلة القادحة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hd4',
              lessonId: 'l-hd-4',
              title: 'الوجيز في علم مصطلح الحديث ومعايير القبول والرد',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.5 MB',
              pageCount: 27
            }
          ],
          videos: [
            {
              id: 'vid-hd4',
              lessonId: 'l-hd-4',
              title: 'علم مصطلح الحديث وضوابط الحكم على الروايات',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '31:30',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hd4',
              lessonId: 'l-hd-4',
              title: 'محاضرة صوتية: شروط الصحيح الخمسة وتحويلها لمعايير تحقق دقيقة',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '30:00',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        }
      ]
    },
    {
      id: 's1-fiqh-ai',
      semesterId: 'sem-1',
      code: 'SDI-105',
      title: 'فقه الذكاء الاصطناعي',
      titleEn: 'Fiqh of Artificial Intelligence',
      description: 'التكييف الفقهي للأنظمة الذكية، الشخصية الاعتبارية للروبوتات، والمسؤولية الجنائية والمدنية عن أفعال الذكاء الاصطناعي.',
      professor: 'د . مولاي عبد الله قاسمي',
      professorTitle: 'أصول التعامل مع الذكاء الاصطناعي',
      credits: 5,
      lessons: [
        {
          id: 'l-fai-1',
          subjectId: 's1-fiqh-ai',
          order: 1,
          title: 'فقه الذكاء الاصطناعي والتكييف الشرعي',
          titleEn: 'Jurisprudential Adaptation of Artificial Intelligence',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'هل الذكاء الاصطناعي أداة محضة أم يمكن منحه ذمة مالية وشخصية اعتبارية؟ دراسة مقارنة مع فقه النوازل والشركات.',
          sections: [
            {
              id: 'sec-fai1-1',
              title: 'التكييف الفقهي للكيانات الذكية',
              body: 'الراجح فقهياً أن الذكاء الاصطناعي يظل آلة وأداة تابعة للمطور والمشغل، ولا تثبت له أهلية وجوب ولا أهلية أداء مستقلة، وتتحمل الجهة المالكة أو المشغلة المسؤولية بمقتضى قواعد الضمان.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fai1',
              lessonId: 'l-fai-1',
              title: 'التكييف الفقهي للذكاء الاصطناعي ومسألة الشخصية الاعتبارية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.6 MB',
              pageCount: 36
            }
          ],
          videos: [
            {
              id: 'vid-fai1',
              lessonId: 'l-fai-1',
              title: 'التكييف الشرعي للأنظمة الذكية وتطبيقاتها المعاصرة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '36:10',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ],
          audios: [
            {
              id: 'aud-fai1',
              lessonId: 'l-fai-1',
              title: 'محاضرة صوتية: التكييف الفقهي للأنظمة الذكية وقواعد الضمان',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '32:00',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ]
        },
        {
          id: 'l-fai-2',
          subjectId: 's1-fiqh-ai',
          order: 2,
          title: 'أخلاقيات الذكاء الاصطناعي من منظور إسلامي',
          titleEn: 'AI Ethics from an Islamic Perspective',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'مقاصد الشريعة الخمسة وحفظ الكليات، والشفافية ومنع التحيز الخوارزمي في ضوء العدل القرآني.',
          sections: [
            {
              id: 'sec-fai2-1',
              title: 'المواثيق الأخلاقية الإسلامية للتقنية',
              body: 'تأصيل مبادئ النفع المجتمعي، درء المفاسد مقدم على جلب المصالح، وعدم خرق الخصوصية الإنسانية والكرامة الآدمية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fai2',
              lessonId: 'l-fai-2',
              title: 'ميثاق أخلاقيات الذكاء الاصطناعي في ضوء مقاصد الشريعة',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.8 MB',
              pageCount: 28
            }
          ],
          videos: [
            {
              id: 'vid-fai2',
              lessonId: 'l-fai-2',
              title: 'أخلاقيات الذكاء الاصطناعي ومبادئ الشفافية والعدالة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '33:45',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ],
          audios: [
            {
              id: 'aud-fai2',
              lessonId: 'l-fai-2',
              title: 'تسجيل صوتي: المقاصد الشرعية وأخلاقيات الخوارزميات الذكية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:15',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ]
        },
        {
          id: 'l-fai-3',
          subjectId: 's1-fiqh-ai',
          order: 3,
          title: 'الذكاء الاصطناعي في العلوم الشرعية: إمكانيات وتحديات',
          titleEn: 'AI in Islamic Sciences: Opportunities & Challenges',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'استشراف آفاق الإفتاء الآلي، تخريج الفروع على الأصول، ومحاذير الهلوسة الرقمية (Hallucination) في نسبة الأقوال.',
          sections: [
            {
              id: 'sec-fai3-1',
              title: 'حدود استقلالية الآلة في الفتوى الشرعية',
              body: 'لا يمكن إنابة الذكاء الاصطناعي في الإفتاء المستقل لافتقاره إلى استشعار المقاصد ورعاية مآلات الأفعال وروح النص، ولكنه أداة مساعدة فذة للمفتي والباحث.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fai3',
              lessonId: 'l-fai-3',
              title: 'ورقة بحثية: فرص ومخاطر الذكاء الاصطناعي في الفتوى والاجتهاد',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.3 MB',
              pageCount: 35
            }
          ],
          videos: [
            {
              id: 'vid-fai3',
              lessonId: 'l-fai-3',
              title: 'الذكاء الاصطناعي والعلوم الشرعية: دراسة استشرافية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '30:20',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ],
          audios: [
            {
              id: 'aud-fai3',
              lessonId: 'l-fai-3',
              title: 'شرح صوتي: حدود الإفتاء الآلي وضوابط الرقابة البشرية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '26:50',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ]
        }
      ]
    },
    {
      id: 's1-principles-ai',
      semesterId: 'sem-1',
      code: 'SDI-106',
      title: 'أصول التعامل مع الذكاء الاصطناعي',
      titleEn: 'Principles of Interacting with Artificial Intelligence',
      description: 'أفضل الممارسات في صياغة الأوامر (Prompt Engineering)، تقييم مخرجات النماذج، والتحقق الأكاديمي من المراجع والمصادر.',
      professor: 'د . مولاي عبد الله قاسمي',
      professorTitle: 'أصول التعامل مع الذكاء الاصطناعي',
      credits: 5,
      lessons: [
        {
          id: 'l-pai-1',
          subjectId: 's1-principles-ai',
          order: 1,
          title: 'مواقع ذكاء اصطناعي وأدوات الباحث',
          titleEn: 'Scholarly AI Platforms & Research Tools',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'استعراض أدوات الاستكشاف المرجعي والأكاديمي (Elicit, Consensus, Perplexity, Semantic Scholar) وتطبيقها في البحث الشرعي.',
          sections: [
            {
              id: 'sec-pai1-1',
              title: 'منهجية التوثيق من المصادر الأصلية',
              body: 'قاعدة عدم الاعتماد على النماذج التوليدية في الاقتباسات المباشرة إلا بعد الرجوع إلى أصل الكتاب ومقابلة الصفحة والطبعة المعتمدة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-pai1',
              lessonId: 'l-pai-1',
              title: 'دليل الباحث الشرعي إلى منصات وأدوات الذكاء الاصطناعي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.0 MB',
              pageCount: 45
            }
          ],
          videos: [
            {
              id: 'vid-pai1',
              lessonId: 'l-pai-1',
              title: 'مواقع ذكاء اصطناعي للباحث الأكاديمي: تدريب تطبيقي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '38:40',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ],
          audios: [
            {
              id: 'aud-pai1',
              lessonId: 'l-pai-1',
              title: 'تسجيل صوتي: استثمار محركات البحث الدلالية في البحوث الفقهية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '28:10',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ]
        },
        {
          id: 'l-pai-2',
          subjectId: 's1-principles-ai',
          order: 2,
          title: 'أصول التعامل مع الذكاء الاصطناعي وهندسة الأوامر',
          titleEn: 'Foundations of AI Prompting & Scientific Verification',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'فنون هندسة الأوامر الشرعية (Role, Context, Constraints, Verification) وكيفية تدريب النموذج على الالتزام بالمصطلح المذهبي.',
          sections: [
            {
              id: 'sec-pai2-1',
              title: 'صياغة البرومبت الشرعي الفعال',
              body: 'تحديد المذهب الفقهي المعتمد، المصادر المستهدفة، صيغة المخرجات (جدول مقارن، شجرة استدلال)، والتحذير من نسبة أقوال غير موثقة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-pai2',
              lessonId: 'l-pai-2',
              title: 'دليل هندسة الأوامر الموجهة للعلوم الشرعية والقانونية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.7 MB',
              pageCount: 30
            }
          ],
          videos: [
            {
              id: 'vid-pai2',
              lessonId: 'l-pai-2',
              title: 'أصول التعامل مع النماذج التوليدية وهندسة الأوامر',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '34:10',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ],
          audios: [
            {
              id: 'aud-pai2',
              lessonId: 'l-pai-2',
              title: 'محاضرة صوتية: فنون هندسة الأوامر وضبط مخرجات الذكاء الاصطناعي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '31:20',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ]
        }
      ]
    },
    {
      id: 's1-english-digital',
      semesterId: 'sem-1',
      code: 'SDI-107',
      title: 'اللغة الإنجليزية',
      titleEn: 'Academic English for Sharia & Digital Innovation',
      description: 'مهارات الكتابة الأكاديمية بالإنجليزية، قراءة الأوراق البحثية، وتطوير المصطلحات الدولية في الشريعة والتقنية.',
      professor: 'ذ . الحسين كناد',
      professorTitle: 'أستاذ اللغة الإنجليزية الأكاديمية والتواصل العلمي',
      credits: 5,
      lessons: [
        {
          id: 'l-en-1',
          subjectId: 's1-english-digital',
          order: 1,
          title: 'Paragraph writing',
          titleEn: 'Academic Paragraph Structure & Coherence',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 40,
          summary: 'Topic sentence, supporting details, concluding sentence, and cohesive devices in academic scholarly writing.',
          sections: [
            {
              id: 'sec-en1-1',
              title: 'Mastering Academic Paragraph Construction',
              body: 'Structuring argumentation in English about Islamic law and tech innovation with scholarly clarity and academic rigor.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-en1',
              lessonId: 'l-en-1',
              title: 'Academic Paragraph Writing Guide for Sharia & Tech Researchers',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '1.9 MB',
              pageCount: 20
            }
          ],
          videos: [
            {
              id: 'vid-en1',
              lessonId: 'l-en-1',
              title: 'Academic Paragraph Writing Workshop',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '28:15',
              speaker: 'ذ . الحسين كناد'
            }
          ],
          audios: [
            {
              id: 'aud-en1',
              lessonId: 'l-en-1',
              title: 'Audio Lecture: Academic Writing Skills & Cohesive Devices',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '25:00',
              speaker: 'ذ . الحسين كناد'
            }
          ]
        },
        {
          id: 'l-en-2',
          subjectId: 's1-english-digital',
          order: 2,
          title: 'WEBSITE: Digital Academic Resources',
          titleEn: 'Evaluating English Digital Academic Repositories',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 40,
          summary: 'Navigating international databases, open-access scholarly repositories, and indexing peer-reviewed journals.',
          sections: [
            {
              id: 'sec-en2-1',
              title: 'Critical Evaluation of Digital Scholarly Platforms',
              body: 'Techniques for reviewing and referencing English publications on Islamic Fintech, ethical AI, and digital jurisprudence.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-en2',
              lessonId: 'l-en-2',
              title: 'Handbook of Academic Web Resources & English Citations',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.1 MB',
              pageCount: 22
            }
          ],
          videos: [
            {
              id: 'vid-en2',
              lessonId: 'l-en-2',
              title: 'Navigating Academic English Web Portals',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '26:30',
              speaker: 'ذ . الحسين كناد'
            }
          ],
          audios: [
            {
              id: 'aud-en2',
              lessonId: 'l-en-2',
              title: 'Audio Guide: Academic Web Portals & Peer-Reviewed Sources',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '23:30',
              speaker: 'ذ . الحسين كناد'
            }
          ]
        },
        {
          id: 'l-en-3',
          subjectId: 's1-english-digital',
          order: 3,
          title: 'Exam: Chariaa & Digital innovation',
          titleEn: 'Comprehensive Exam & Terminology Review',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'Review of foundational terminology: Ijtihad, Fatwa, Usul, AI Alignment, Prompting, Machine Learning, Ontology.',
          sections: [
            {
              id: 'sec-en3-1',
              title: 'Exam Preparation & Technical Terminology Lexicon',
              body: 'Key concepts connecting Islamic legal theory and computer science in international academic discourse.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-en3',
              lessonId: 'l-en-3',
              title: 'Review Sheet & Glossary: Sharia and Digital Innovation',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.5 MB',
              pageCount: 24
            }
          ],
          videos: [
            {
              id: 'vid-en3',
              lessonId: 'l-en-3',
              title: 'Comprehensive Review Session for Master Students',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '32:00',
              speaker: 'ذ . الحسين كناد'
            }
          ],
          audios: [
            {
              id: 'aud-en3',
              lessonId: 'l-en-3',
              title: 'Audio Review: Technical Terminology in Sharia & AI',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '27:45',
              speaker: 'ذ . الحسين كناد'
            }
          ]
        }
      ]
    }
  ]
};
