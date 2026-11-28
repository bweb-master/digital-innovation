import { Semester } from '../../types';

export const semester4: Semester = {
  id: 'sem-4',
  code: 'S4',
  title: 'الفصل الرابع: التدريب الميداني ومشروع التخرج',
  titleEn: 'Semester 4: Field Internship & Master Thesis',
  description: 'الفصل الختامي المخصص للتدريب والبحث الميداني، ومواقع وأدوات الذكاء الاصطناعي الأكاديمية، وإعداد ومناقشة رسائل الماستر الرصينة.',
  subjects: [
    {
      id: 's4-field-internship',
      semesterId: 'sem-4',
      code: 'SDI-401',
      title: 'التدريب والبحث الميداني',
      titleEn: 'Field Internship & Applied Research',
      description: 'فترة التدريب الميداني في المؤسسات القضائية، المجالس العلمية، والشركات الناشئة في التكنولوجيا الشرعية والمالية الإسلامية.',
      professor: 'لجنة التأطير الميداني برئاسة د. عبد الكريم خلفي',
      professorTitle: 'كلية الشريعة والقانون | جامعة ابن زهر',
      credits: 15,
      lessons: [
        {
          id: 'l-intern-1',
          subjectId: 's4-field-internship',
          order: 1,
          title: 'منهجية التقرير الميداني والتدريب المؤسساتي',
          titleEn: 'Field Internship Methodology & Institutional Reporting',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'دليل إعداد تقرير التدريب الميداني، توثيق التجارب، واستثمار النوازل الواقعية في الأبحاث الأكاديمية.',
          sections: [
            {
              id: 'sec-int1-1',
              title: 'أهداف التدريب الميداني في ماستر الشريعة والابتكار الرقمي',
              body: 'الاحتكاك المباشر بالمؤسسات الفاعلة (المحاكم، البنوك التشاركية، المجالس العلمية، الهيئات الإفتائية) ونقل الإشكالات الميدانية إلى مختبرات المعالجة الرقمية والحوسبية.',
              type: 'text'
            },
            {
              id: 'sec-int1-2',
              title: 'مراحل إنجاز ملف التدريب الميداني',
              body: 'جدول يوضح الجدول الزمني لإنجاز التقرير وتقييم المشرف الميداني والأكاديمي.',
              type: 'table',
              tableData: {
                headers: ['المرحلة', 'المدة', 'المخرجات المطلوبة'],
                rows: [
                  ['الملاحظة والاستكشاف', 'الأسبوع 1 - 2', 'تحديد إشكالية التحول الرقمي بالمؤسسة المضيفة'],
                  ['التطبيق وجمع المعطيات', 'الأسبوع 3 - 6', 'جمع النماذج والوثائق والمقابلات مع الفاعلين'],
                  ['الصياغة والتحليل الشرعي', 'الأسبوع 7 - 8', 'إعداد مسودة تقرير التدريب الميداني وعرضه على المؤطر']
                ]
              }
            }
          ],
          pdfs: [
            {
              id: 'pdf-int1',
              lessonId: 'l-intern-1',
              title: 'دليل التدريب والبحث الميداني المعتمد',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.6 MB',
              pageCount: 36
            }
          ],
          videos: [
            {
              id: 'vid-int1',
              lessonId: 'l-intern-1',
              title: 'محاضرة توجيهية: ضوابط التدريب الميداني والبحث التطبيقي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '35:20',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-int1',
              lessonId: 'l-intern-1',
              title: 'محاضرة صوتية: توجيهات حول التدريب الميداني وكتابة التقارير',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '28:40',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        }
      ]
    },
    {
      id: 's4-master-thesis',
      semesterId: 'sem-4',
      code: 'SDI-402',
      title: 'مشروع نهاية الدراسة / رسالة التخرج',
      titleEn: 'Master Dissertation & Graduation Project',
      description: 'إعداد ومناقشة رسالة الماستر التطبيقية التي تجمع بين الإتقان الشرعي والابتكار الرقمي التكنولوجي.',
      professor: 'لجنة الإشراف الأكاديمي برئاسة د. عبد الكريم خلفي',
      professorTitle: 'كلية الشريعة والقانون | جامعة ابن زهر',
      credits: 15,
      lessons: [
        {
          id: 'l-mst-1',
          subjectId: 's4-master-thesis',
          order: 1,
          title: 'مواقع ذكاء اصطناعي وأدوات الباحث الأكاديمي المتقدمة',
          titleEn: 'Advanced Academic AI Platforms & Scholarly Tooling',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'إدارة المراجع (Zotero, Mendeley)، الاستكشاف الأدبي المنهجي (Connected Papers, Litmaps)، التحليل الإحصائي، وتوليد الفهارس العلمية الآلية.',
          sections: [
            {
              id: 'sec-mst1-1',
              title: 'الأدوات الرقمية لمرحلة إعداد الأطروحة',
              body: 'تنظيم خطة البحث، المراجع التراثية والمعاصرة، وضبط الاستشهادات وفق معايير APA والمعايير المعتمدة بجامعة ابن زهر.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-mst1',
              lessonId: 'l-mst-1',
              title: 'دليل أدوات الذكاء الاصطناعي لإنجاز أطروحة الماستر',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '5.2 MB',
              pageCount: 52
            }
          ],
          videos: [
            {
              id: 'vid-mst1',
              lessonId: 'l-mst-1',
              title: 'أدوات الذكاء الاصطناعي للباحث الأكاديمي: ورشة تطبيقية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '52:10',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-mst1',
              lessonId: 'l-mst-1',
              title: 'تسجيل صوتي: توظيف أدوات البحث الأكاديمي في أطروحة الماستر',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '40:15',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        },
        {
          id: 'l-mst-2',
          subjectId: 's4-master-thesis',
          order: 2,
          title: 'كيفية تصميم بحث ماستر متميز وضوابط المناقشة',
          titleEn: 'Designing a Rigorous Master Dissertation & Defense Guidelines',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 60,
          summary: 'اختيار الموضوع النازل، بناء الإشكالية المركزية، صياغة الفرضيات، تحديد خطة البحث (الأبواب والفصول والمباحث)، وأخلاقيات المناقشة العلمية.',
          sections: [
            {
              id: 'sec-mst2-1',
              title: 'دليل إعداد ومناقشة رسائل ماستر الشريعة والابتكار الرقمي',
              body: 'المعايير المعتمدة في الماستر: النزاهة العلمية، الابتكار التقني، الربط المقاصدي، والجاهزية للنشر الدولي في المجلات المحكمة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-mst2',
              lessonId: 'l-mst-2',
              title: 'الدليل المنهجي الرسمي لكتابة بحث ماستر الشريعة والابتكار',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.8 MB',
              pageCount: 64
            }
          ],
          videos: [
            {
              id: 'vid-mst2',
              lessonId: 'l-mst-2',
              title: 'خطوات إعداد ومناقشة بحث الماستر وفق المعايير الجامعية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '58:45',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-mst2',
              lessonId: 'l-mst-2',
              title: 'محاضرة صوتية: ضوابط ومعايير مناقشة رسائل الماستر الرصينة',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '45:00',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        }
      ]
    }
  ]
};
