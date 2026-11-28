import { Semester } from '../../types';

export const semester3: Semester = {
  id: 'sem-3',
  code: 'S3',
  title: 'الفصل الثالث: صناعة الفتوى والاجتهاد والتشريعات',
  titleEn: 'Semester 3: Fatwa Engineering, Ijtihad & AI Legislation',
  description: 'يركز هذا الفصل التخصصي المتقدم على مكننة الفتوى، فقه السيرة، تشريعات الذكاء الاصطناعي، وعمليات الاستنباط الفقهي الآلية.',
  subjects: [
    {
      id: 's3-fatwa-ai',
      semesterId: 'sem-3',
      code: 'SDI-301',
      title: 'صناعة الفتوى والذكاء الاصطناعي',
      titleEn: 'Fatwa Engineering & Artificial Intelligence',
      description: 'أركان الفتوى، شروط المفتي والمستفتي، المواءمة بين النص والواقع، ومخاطر وأسس أتمتة الإفتاء.',
      professor: 'د . سالم انيس',
      professorTitle: 'أستاذ الفقه وأصوله والنوازل المعاصرة',
      credits: 5,
      lessons: [
        {
          id: 'l-fa-1',
          subjectId: 's3-fatwa-ai',
          order: 1,
          title: 'صناعة الفتوى وأركانها المنهجية',
          titleEn: 'Methodological Pillars of Fatwa Issuance',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'فهم الواقعة، تكييفها الشرعي، استحضار النص والعلة، ومراعاة المآل وسد الذرائع في الفتوى.',
          sections: [
            {
              id: 'sec-fa1-1',
              title: 'الفتوى بين الفقه والواقع المعاش',
              body: 'الفتوى ليست مجرد استدعاء للنص المجرد، بل هي تنزيل للحكم الكلي على الواقعة الجزئية بعد إدراك ملابساتها النفسية والاجتماعية والاقتصادية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fa1',
              lessonId: 'l-fa-1',
              title: 'صناعة الفتوى وضوابطها في النوازل المعاصرة',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.1 MB',
              pageCount: 32
            }
          ],
          videos: [
            {
              id: 'vid-fa1',
              lessonId: 'l-fa-1',
              title: 'أركان الفتوى وضوابط الاستنباط الفقهي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '31:40',
              speaker: 'د . سالم انيس'
            }
          ],
          audios: [
            {
              id: 'aud-fa1',
              lessonId: 'l-fa-1',
              title: 'محاضرة صوتية: صناعة الفتوى وتنزيل الحكم على الواقع للدكتور سالم انيس',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:30',
              speaker: 'د . سالم انيس'
            }
          ]
        },
        {
          id: 'l-fa-2',
          subjectId: 's3-fatwa-ai',
          order: 2,
          title: 'الأنظمة الخبيرة للإفتاء والتحول الرقمي',
          titleEn: 'Expert Systems for Fatwa & Digital Transition',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'بناء قواعد المعرفة الفقهية ونظم شجرة القرارات (Decision Trees) المساعدة في فرز أسئلة المستفتين وتوجيهها للمفتي المؤهل.',
          sections: [
            {
              id: 'sec-fa2-1',
              title: 'التكامل بين المفتي البشري والمساعد الذكي',
              body: 'توظيف الذكاء الاصطناعي في جمع النظائر الفقهية، وفحص النصوص السابقة، وتلخيص السوابق الإفتائية لخدمة هيئات الإفتاء الرسمية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-fa2',
              lessonId: 'l-fa-2',
              title: 'الأنظمة الخبيرة وتطبيقاتها في المؤسسات الإفتائية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.6 MB',
              pageCount: 36
            }
          ],
          videos: [
            {
              id: 'vid-fa2',
              lessonId: 'l-fa-2',
              title: 'الأنظمة الخبيرة في مساعدة المفتي وتحليل النوازل',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '35:20',
              speaker: 'د . سالم انيس'
            }
          ],
          audios: [
            {
              id: 'aud-fa2',
              lessonId: 'l-fa-2',
              title: 'تسجيل صوتي: الأنظمة الخبيرة ومستقبل الفتوى المؤسسية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '33:10',
              speaker: 'د . سالم انيس'
            }
          ]
        }
      ]
    },
    {
      id: 's3-seerah-computation',
      semesterId: 'sem-3',
      code: 'SDI-302',
      title: 'فقه السيرة والحوسبة',
      titleEn: 'Seerah Jurisprudence & Computational Analytics',
      description: 'استنباط الدروس والأحكام المقاصدية والسياسية من السيرة النبوية، والخرائط الجغرافية والزمنية التفاعلية للغزوات والسرايا.',
      professor: 'د . عبد الكريم خلفي',
      professorTitle: 'أستاذ التعليم العالي بكلية الشريعة والقانون - أيت ملول',
      credits: 5,
      lessons: [
        {
          id: 'l-sc-1',
          subjectId: 's3-seerah-computation',
          order: 1,
          title: 'الدروس الفقهية والمقاصدية من السيرة النبوية',
          titleEn: 'Jurisprudential & Objective Lessons from the Prophetic Biography',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'فقه العهود والمواثيق (صحيفة المدينة، صلح الحديبية) وتطبيقاته في فقه الدولة والعلاقات الدولية المعاصرة.',
          sections: [
            {
              id: 'sec-sc1-1',
              title: 'وثيقة المدينة كنموذج دستوري مدني متقدم',
              body: 'تحليل بنود صحيفة المدينة وأبعادها التشريعية في إرساء مبادئ المواطنة والتعايش وحماية الحريات الدينية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-sc1',
              lessonId: 'l-sc-1',
              title: 'فقه السيرة النبوية واستنباط الأحكام الدستورية والسياسية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.8 MB',
              pageCount: 40
            }
          ],
          videos: [
            {
              id: 'vid-sc1',
              lessonId: 'l-sc-1',
              title: 'محاضرة في فقه السيرة النبوية والدروس المقاصدية المعاصرة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '37:10',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-sc1',
              lessonId: 'l-sc-1',
              title: 'محاضرة صوتية: فقه السيرة النبوية وأبعادها التشريعية للدكتور عبد الكريم خلفي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '35:40',
              speaker: 'د . عبد الكريم خلفي',
              description: 'محاضرة صوتية متميزة للأستاذ المشرف الدكتور عبد الكريم خلفي حول الأحكام الفقهية المستنبطة من السيرة.'
            }
          ]
        },
        {
          id: 'l-sc-2',
          subjectId: 's3-seerah-computation',
          order: 2,
          title: 'الخرائط الزمانية والمكانية الرقمية لأحداث السيرة',
          titleEn: 'Spatial & Temporal GIS Mapping of Prophetic Seerah',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'توظيف نظم المعلومات الجغرافية (GIS) والرسوم ثلاثية الأبعاد في نمذجة مسارات الهجرة والغزوات وتوزيع القبائل.',
          sections: [
            {
              id: 'sec-sc2-1',
              title: 'النمذجة الجغرافية لمسار الهجرة النبوية الشريفة',
              body: 'استخدام صور الأقمار الصناعية والبيانات الطبوغرافية لإعادة استكشاف معالم التضاريس والمسالك التي سلكها الركب النبوي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-sc2',
              lessonId: 'l-sc-2',
              title: 'أطلس السيرة النبوية الرقمي وتطبيقات نظم المعلومات الجغرافية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.5 MB',
              pageCount: 42
            }
          ],
          videos: [
            {
              id: 'vid-sc2',
              lessonId: 'l-sc-2',
              title: 'حوسبة أحداث السيرة وبناء الخرائط التفاعلية الذكية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '34:50',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-sc2',
              lessonId: 'l-sc-2',
              title: 'تسجيل صوتي: النمذجة الجغرافية والتاريخية لأحداث السيرة النبوية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '30:20',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        }
      ]
    },
    {
      id: 's3-ai-ijtihad-techniques',
      semesterId: 'sem-3',
      code: 'SDI-303',
      title: 'تقنيات الذكاء الاصطناعي في الاجتهاد الفقهي',
      titleEn: 'AI Techniques in Jurisprudential Ijtihad',
      description: 'الاجتهاد الجماعي الرقمي، محاكاة تخريج الفروع على الأصول، ومحركات التحقق من مطابقة العقود الذكية لأحكام الشريعة.',
      professor: 'د . أسامة الروكي',
      professorTitle: 'أستاذ أصول الفقه والتأصيل المعرفي',
      credits: 5,
      lessons: [
        {
          id: 'l-aij-1',
          subjectId: 's3-ai-ijtihad-techniques',
          order: 1,
          title: 'الاجتهاد الرقمي وتخريج المناط وتنقيحه',
          titleEn: 'Digital Ijtihad: Manaat Verification & Extraction',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'مسالك العلة في الأصول (الإجماع، النص، الإيماء، السبر والتقسيم) وتمثيلها كإجراءات فحص واختبار حوسبية.',
          sections: [
            {
              id: 'sec-aij1-1',
              title: 'السبر والتقسيم كخوارزمية استبعاد منطقية',
              body: 'حصر الأوصاف المحتملة في الأصل واستبعاد الأوصاف الطردية غير المؤثرة لإثبات الوصف المناسب المعتبر شرعاً.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-aij1',
              lessonId: 'l-aij-1',
              title: 'مسالك العلة الأصولية وتمثيلها في خوارزميات الاستدلال الذكي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.2 MB',
              pageCount: 34
            }
          ],
          videos: [
            {
              id: 'vid-aij1',
              lessonId: 'l-aij-1',
              title: 'الاجتهاد الفقهي ومسالك العلة في العصر الرقمي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '33:15',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-aij1',
              lessonId: 'l-aij-1',
              title: 'محاضرة صوتية: مسالك العلة الأصولية في البيئات الخوارزمية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:50',
              speaker: 'د . أسامة الروكي'
            }
          ]
        }
      ]
    },
    {
      id: 's3-ai-legislation',
      semesterId: 'sem-3',
      code: 'SDI-304',
      title: 'تشريعات الذكاء الاصطناعي',
      titleEn: 'Artificial Intelligence Legal Frameworks & Regulations',
      description: 'القوانين المنظمة للذكاء الاصطناعي (EU AI Act)، الملكية الفكرية للمحتوى المولد بالذكاء الاصطناعي، والمسؤولية التقصيرية.',
      professor: 'د . عبد الله بوضاض',
      professorTitle: 'أستاذ القانون الخاص والتشريعات الرقمية',
      credits: 5,
      lessons: [
        {
          id: 'l-al-1',
          subjectId: 's3-ai-legislation',
          order: 1,
          title: 'الأطر القانونية والتشريعية للذكاء الاصطناعي',
          titleEn: 'Legal Frameworks & AI Classification Systems',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'تصنيف المخاطر (مخاطر غير مقبولة، عالية، محدودة، دنيا)، وحماية البيانات الشخصية وفق القانون المغربي والدولي.',
          sections: [
            {
              id: 'sec-al1-1',
              title: 'مقارنة بين القانون الوضعي ومقاصد الشريعة في ضبط مخاطر التقنية',
              body: 'توافق مبدأ الحظر الوقائي للأنظمة ذات الخطورة غير المقبولة مع قاعدة سد الذرائع ودرء المفاسد في الفقه الإسلامي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-al1',
              lessonId: 'l-al-1',
              title: 'التنظيم التشريعي للذكاء الاصطناعي: دراسة مقارنة',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.7 MB',
              pageCount: 38
            }
          ],
          videos: [
            {
              id: 'vid-al1',
              lessonId: 'l-al-1',
              title: 'تشريعات الذكاء الاصطناعي وتحديات المسؤولية القانونية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '36:30',
              speaker: 'د . عبد الله بوضاض'
            }
          ],
          audios: [
            {
              id: 'aud-al1',
              lessonId: 'l-al-1',
              title: 'محاضرة صوتية: الأطر التشريعية للذكاء الاصطناعي والمسؤولية التقصيرية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '32:40',
              speaker: 'د . عبد الله بوضاض'
            }
          ]
        }
      ]
    },
    {
      id: 's3-hadith-fiqh-computation',
      semesterId: 'sem-3',
      code: 'SDI-305',
      title: 'فقه الحديث والحوسبة',
      titleEn: 'Hadith Jurisprudence & Computational Deduction',
      description: 'فهم دلالات ألفاظ الحديث، الجمع بين الروايات المختلفة، دراسة أسباب ورود الحديث، واستخراج الأحكام الفقهية بالنظم الذكية.',
      professor: 'د . جعفر أبو القاسم',
      professorTitle: 'أستاذ فقه السنة والمعاملات',
      credits: 5,
      lessons: [
        {
          id: 'l-hfc-1',
          subjectId: 's3-hadith-fiqh-computation',
          order: 1,
          title: 'فهم دلالات ألفاظ الحديث النبوي وأسباب الورود',
          titleEn: 'Semantics of Hadith Vocabulary & Context of Occurrence',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'أثر معرفة سبب ورود الحديث في تخصيص العام وتقييد المطلق، ودور قواعد البيانات في ربط الوقائع بالنصوص.',
          sections: [
            {
              id: 'sec-hfc1-1',
              title: 'أسباب الورود كقرائن سياقية حاسمة',
              body: 'التمييز بين التصرف النبوي بالتبليغ والفتوى، والتصرف بالإمامة والقضاء، والتصرف بالجبلة والعادة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hfc1',
              lessonId: 'l-hfc-1',
              title: 'فقه الحديث ودلالات الألفاظ وأسباب الورود',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.3 MB',
              pageCount: 35
            }
          ],
          videos: [
            {
              id: 'vid-hfc1',
              lessonId: 'l-hfc-1',
              title: 'أسباب ورود الحديث ودلالات الألفاظ الفقهية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '32:40',
              speaker: 'د . جعفر أبو القاسم'
            }
          ],
          audios: [
            {
              id: 'aud-hfc1',
              lessonId: 'l-hfc-1',
              title: 'محاضرة صوتية: فقه الحديث وأسباب الورود في بناء الأحكام',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '30:10',
              speaker: 'د . جعفر أبو القاسم'
            }
          ]
        }
      ]
    },
    {
      id: 's3-ai-istinbat-process',
      semesterId: 'sem-3',
      code: 'SDI-306',
      title: 'الذكاء الاصطناعي وعملية الاستنباط الفقهي',
      titleEn: 'AI & the Process of Jurisprudential Deduction',
      description: 'هندسة عملية الاستنباط الفقهي، تحويل القواعد الأصولية إلى شروط خوارزمية، ومحاكاة القياس الفقهي والاجتهاد بالرأي.',
      professor: 'د . عبد القادر بن عياد',
      professorTitle: 'أستاذ الفقه وأصوله ومقاصد الشريعة',
      credits: 5,
      lessons: [
        {
          id: 'l-aio-1',
          subjectId: 's3-ai-istinbat-process',
          order: 1,
          title: 'هندسة الاستنباط الفقهي ومحاكاة القياس الأصولي',
          titleEn: 'Engineering Fiqh Deduction & Simulating Qiyas',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'خريطة الخطوات الذهنية للمجتهد الأصولي، وكيفية بناء نماذج حوسبية تساند الفقيه في استحضار الأدلة وتخريج الفروع.',
          sections: [
            {
              id: 'sec-aio1-1',
              title: 'بناء محرك القياس الأصولي (Qiyas Inference Engine)',
              body: 'الربط بين الأصل والفرع عبر العلة المشتركة، مع استبعاد الفوارق المؤثرة وتطبيق شروط صحة القياس الأصولي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-aio1',
              lessonId: 'l-aio-1',
              title: 'الذكاء الاصطناعي وعملية الاستنباط الفقهي: الرؤية والنموذج',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.1 MB',
              pageCount: 42
            }
          ],
          videos: [
            {
              id: 'vid-aio1',
              lessonId: 'l-aio-1',
              title: 'هندسة الاستنباط الفقهي والقياس الأصولي بالحوسبة الذكية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '38:00',
              speaker: 'د . عبد القادر بن عياد'
            }
          ],
          audios: [
            {
              id: 'aud-aio1',
              lessonId: 'l-aio-1',
              title: 'محاضرة صوتية: خطوات الاستنباط الفقهي وتمثيلها في النظم الذكية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '34:25',
              speaker: 'د . عبد القادر بن عياد'
            }
          ]
        }
      ]
    },
    {
      id: 's3-informatics-digitization',
      semesterId: 'sem-3',
      code: 'SDI-307',
      title: 'المعلوميات والرقمنة',
      titleEn: 'Informatics, Systems & Digital Transformation',
      description: 'هندسة النظم المعلوماتية، معالجة البيانات الضخمة، والتحول الرقمي في الإدارة القضائية والمؤسسات الشرعية.',
      professor: 'د . عبد الجليل الهيري',
      professorTitle: 'أستاذ المعلوميات وهندسة البرمجيات والنظم الرقمية',
      credits: 5,
      lessons: [
        {
          id: 'l-info-1',
          subjectId: 's3-informatics-digitization',
          order: 1,
          title: 'هندسة النظم المعلوماتية وقواعد البيانات الشرعية',
          titleEn: 'Information Systems Architecture & Sharia Databases',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'مبادئ تصميم بنى المعطيات، نمذجة النظم العلائقية (Relational) وغير العلائقية (NoSQL)، وأمن المعلومات الشرعية الرقمية.',
          sections: [
            {
              id: 'sec-inf1-1',
              title: 'المعمارية البرمجية للمنصات الأكاديمية والشرعية',
              body: 'تحديد مستويات النظام: واجهات المستخدم (Frontend)، الخدمات البرمجية (Microservices/API)، ومستودعات البيانات التراثية المؤمنة.',
              type: 'text'
            },
            {
              id: 'sec-inf1-2',
              title: 'مقارنة نظم إدارة قواعد البيانات في التطبيقات التراثية',
              body: 'جدول تحليلي لأداء نظم قواعد البيانات في معالجة المخطوطات والنصوص المحققة.',
              type: 'table',
              tableData: {
                headers: ['نوع قاعدة البيانات', 'الاستخدام الأمثل', 'الميزة في العلوم الشرعية'],
                rows: [
                  ['قواعد بيانية رسمية (Graph DB)', 'أسانيد الرواة وشبكات العلاقات التراثية', 'استعلام فوري عن اتصال وانقطاع السند'],
                  ['قواعد المتجهات (Vector DB)', 'البحث الدلالي بالنصوص القرآنية والحديثية', 'مطابقة المعاني دون التقيد بحرفية اللفظ'],
                  ['قواعد علائقية (Relational SQL)', 'المعاملات المالية والعقود والسجلات الطلابية', 'أعلى درجات التوثيق والتكاملية (ACID)']
                ]
              }
            }
          ],
          pdfs: [
            {
              id: 'pdf-inf1',
              lessonId: 'l-info-1',
              title: 'دليل النظم المعلوماتية والرقمنة المؤسسية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.9 MB',
              pageCount: 38
            }
          ],
          videos: [
            {
              id: 'vid-inf1',
              lessonId: 'l-info-1',
              title: 'محاضرة: المعلوميات والرقمنة في خدمة الدراسات الشرعية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '42:15',
              speaker: 'د . عبد الجليل الهيري'
            }
          ],
          audios: [
            {
              id: 'aud-inf1',
              lessonId: 'l-info-1',
              title: 'محاضرة صوتية: هندسة البرمجيات والتحول الرقمي للدكتور عبد الجليل الهيري',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '31:50',
              speaker: 'د . عبد الجليل الهيري'
            }
          ]
        },
        {
          id: 'l-info-2',
          subjectId: 's3-informatics-digitization',
          order: 2,
          title: 'التحول الرقمي والذكاء الاصطناعي في العدالة الذكية',
          titleEn: 'Digital Transformation & AI in Smart Justice',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'رقمنة المساطر القضائية، التقاضي عن بعد، العقود الذكية، وتطبيقات الحوسبة السحابية في المؤسسات الشرعية والقانونية.',
          sections: [
            {
              id: 'sec-inf2-1',
              title: 'منظومة العدالة الذكية ومقاصد الشريعة في تيسير التقاضي',
              body: 'دراسة تطبيقات المحاكم الرقمية ومنصات الصلح والوساطة الإلكترونية، ومدى مطابقتها لضمانات العدالة وحماية حقوق المتقاضين.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-inf2',
              lessonId: 'l-info-2',
              title: 'التحول الرقمي والأمن السيبراني في المؤسسات القانونية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.4 MB',
              pageCount: 45
            }
          ],
          videos: [
            {
              id: 'vid-inf2',
              lessonId: 'l-info-2',
              title: 'محاضرة: منظومة التقاضي الرقمي وأدوات الحوسبة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '40:00',
              speaker: 'د . عبد الجليل الهيري'
            }
          ],
          audios: [
            {
              id: 'aud-inf2',
              lessonId: 'l-info-2',
              title: 'شرح صوتي: تطبيقات الحوسبة السحابية والأمن الرقمي في المؤسسات الشرعية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:40',
              speaker: 'د . عبد الجليل الهيري'
            }
          ]
        }
      ]
    }
  ]
};
