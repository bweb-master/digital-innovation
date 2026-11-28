import { Semester } from '../../types';

export const semester2: Semester = {
  id: 'sem-2',
  code: 'S2',
  title: 'الفصل الثاني: التفسير الفقهي والترجيح الآلي',
  titleEn: 'Semester 2: Jurisprudential Exegesis & Automated Weighting',
  description: 'يعمق هذا الفصل دراسة التفسير الفقهي، الحكم على الحديث، الفقه المقارن، وأخلاقيات التقنية وثقافة ريادة الأعمال.',
  subjects: [
    {
      id: 's2-tafsir-computation',
      semesterId: 'sem-2',
      code: 'SDI-201',
      title: 'التفسير الفقهي ونتائج الحوسبة',
      titleEn: 'Jurisprudential Exegesis & Computational Outcomes',
      description: 'دراسة آيات الأحكام، الأصول والمناهج والمؤلفات، والتفسير الفقهي والابتكار الرقمي وقضايا النوازل المعاصرة كالتعديل الوراثي.',
      professor: 'د . أسامة الروكي',
      professorTitle: 'أستاذ التفسير وعلوم القرآن',
      credits: 5,
      lessons: [
        {
          id: 'l-tf-1',
          subjectId: 's2-tafsir-computation',
          order: 1,
          title: 'الأصول والمناهج والمؤلفات',
          titleEn: 'Foundations, Methodologies & Classical Literature',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'مناهج أئمة التفسير الفقهي (الجصاص، إلكيا الهراسي، ابن العربي، القرطبي) وتوثيق استدلالاتهم في قواعد بيانات رقمية.',
          sections: [
            {
              id: 'sec-tf1-1',
              title: 'مدارس التفسير الفقهي الأربعة',
              body: 'مقارنة بين المنهج الحنفي والمالكي والشافعي والحنبلي في التعامل مع آيات الأحكام ووجوه الاستنباط.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-tf1',
              lessonId: 'l-tf-1',
              title: 'مناهج المفسرين في استنباط الأحكام الفقهية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.5 MB',
              pageCount: 38
            }
          ],
          videos: [
            {
              id: 'vid-tf1',
              lessonId: 'l-tf-1',
              title: 'الأصول والمناهج الكبرى في التفسير الفقهي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '34:20',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-tf1',
              lessonId: 'l-tf-1',
              title: 'محاضرة صوتية: مناهج التفسير الفقهي وتحليل الاستدلال القرآني',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '31:10',
              speaker: 'د . أسامة الروكي'
            }
          ]
        },
        {
          id: 'l-tf-2',
          subjectId: 's2-tafsir-computation',
          order: 2,
          title: 'التعديل الوراثي بين الاصلاح والتغيير',
          titleEn: 'Genetic Editing: Between Reform & Creation Alteration',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'التكييف الفقهي لتقنيات كريسبر (CRISPR) في ضوء قوله تعالى (ولآمرنهم فليغيرن خلق الله)، وتحليل الآراء بمحركات المقارنة الفقهية.',
          sections: [
            {
              id: 'sec-tf2-1',
              title: 'التمييز بين العلاج الطبي وتغيير الفطرة',
              body: 'التفرقة بين التعديل الوراثي في الخلايا الجسدية لدرء الأمراض وبين العبث بالجينات التناسلية وتغيير خلق الله.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-tf2',
              lessonId: 'l-tf-2',
              title: 'التعديل الوراثي في ميزان التفسير الفقهي ومقاصد الشريعة',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.1 MB',
              pageCount: 32
            }
          ],
          videos: [
            {
              id: 'vid-tf2',
              lessonId: 'l-tf-2',
              title: 'نازلة التعديل الوراثي: قراءة تفسيرية فقهية معاصرة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '36:15',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-tf2',
              lessonId: 'l-tf-2',
              title: 'تسجيل صوتي: نازلة التعديل الوراثي والضوابط المقاصدية للتفسير',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '33:40',
              speaker: 'د . أسامة الروكي'
            }
          ]
        },
        {
          id: 'l-tf-3',
          subjectId: 's2-tafsir-computation',
          order: 3,
          title: 'المفهوم والنشأة والتأليف',
          titleEn: 'Concept, Genesis & Composition of Fiqh Tafsir',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 40,
          summary: 'تاريخ تدوين كتب أحكام القرآن ومراحل التأليف التفسيري المتخصص.',
          sections: [
            {
              id: 'sec-tf3-1',
              title: 'نشأة كتب أحكام القرآن المستقلة',
              body: 'بدءاً من أحكام القرآن للشافعي والطحاوي والجصاص وابن العربي، وتطور هذا الفن المعرفي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-tf3',
              lessonId: 'l-tf-3',
              title: 'المصنفات الفقهية التفسيرية: تاريخها ومنهجياتها',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.4 MB',
              pageCount: 26
            }
          ],
          videos: [
            {
              id: 'vid-tf3',
              lessonId: 'l-tf-3',
              title: 'تاريخ تدوين كتب أحكام القرآن عبر العصور',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '29:50',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-tf3',
              lessonId: 'l-tf-3',
              title: 'شرح صوتي: نشأة فن أحكام القرآن وأبرز المصنفين',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '26:30',
              speaker: 'د . أسامة الروكي'
            }
          ]
        },
        {
          id: 'l-tf-4',
          subjectId: 's2-tafsir-computation',
          order: 4,
          title: 'التفسير الفقهي والابتكار الرقمي',
          titleEn: 'Fiqh Tafsir & Digital Innovation',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'محركات البحث الدلالية في آيات الأحكام، وربط نصوص التفسير بالقضايا القانونية المعاصرة عبر الذكاء الاصطناعي.',
          sections: [
            {
              id: 'sec-tf4-1',
              title: 'تقنيات الاسترجاع المعرفي من التفاسير الفقهية',
              body: 'استخدام نماذج التضمين الدلالي (Embeddings) لاستخراج الأحكام القرآنية المتعلقة بالمعاملات الرقمية المعاصرة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-tf4',
              lessonId: 'l-tf-4',
              title: 'التفسير الفقهي والابتكار الرقمي: آفاق وتطبيقات',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.9 MB',
              pageCount: 30
            }
          ],
          videos: [
            {
              id: 'vid-tf4',
              lessonId: 'l-tf-4',
              title: 'التفسير الفقهي والابتكار الرقمي: نحو منظومة استنباط ذكية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '31:40',
              speaker: 'د . أسامة الروكي'
            }
          ],
          audios: [
            {
              id: 'aud-tf4',
              lessonId: 'l-tf-4',
              title: 'محاضرة صوتية: استرجاع الأحكام القرآنية بنماذج الذكاء الاصطناعي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:00',
              speaker: 'د . أسامة الروكي'
            }
          ]
        }
      ]
    },
    {
      id: 's2-hadith-judgment-ai',
      semesterId: 'sem-2',
      code: 'SDI-202',
      title: 'الحكم على الأحاديث النبوية وقدرات الذكاء الاصطناعي',
      titleEn: 'Hadith Authentication & AI Capabilities',
      description: 'تطبيقات عملية على دراسة الأحاديث، علم الجرح والتعديل، علم دراسة الأسانيد، وعلم التخريج مدعوماً بالخوارزميات.',
      professor: 'د . عبد الكريم خلفي',
      professorTitle: 'أستاذ التعليم العالي بكلية الشريعة والقانون - المشرف الأكاديمي',
      credits: 5,
      lessons: [
        {
          id: 'l-hj-1',
          subjectId: 's2-hadith-judgment-ai',
          order: 1,
          title: 'تطبيقات عملية على دراسة الأحاديث',
          titleEn: 'Practical Applications in Hadith Verification',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'خطوات دراسة حديث نبوي من جمع الطرق والمصادر إلى الموازنة بين أقوال النقاد وإصدار الحكم النهائي.',
          sections: [
            {
              id: 'sec-hj1-1',
              title: 'خطوات التخريج والدراسة الحديثية',
              body: 'تحديد مخرج الحديث، رسم شجرة الأسانيد، ترجمة الرواة، فحص الاتصال والسماع، ورصد الشواهد والمتابعات.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hj1',
              lessonId: 'l-hj-1',
              title: 'دليل التطبيقات العملية لدراسة الأسانيد والحكم على الروايات',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.4 MB',
              pageCount: 46
            }
          ],
          videos: [
            {
              id: 'vid-hj1',
              lessonId: 'l-hj-1',
              title: 'محاضرة: التطبيقات العملية في الحكم على الأحاديث والتحقق الآلي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '42:15',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hj1',
              lessonId: 'l-hj-1',
              title: 'محاضرة صوتية: خطوات دراسة الإسناد والحكم على المتون للدكتور عبد الكريم خلفي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '38:20',
              speaker: 'د . عبد الكريم خلفي',
              description: 'شرح صوتي مستفيض للأستاذ المشرف الدكتور عبد الكريم خلفي في منهجيات نقد الأسانيد.'
            }
          ]
        },
        {
          id: 'l-hj-2',
          subjectId: 's2-hadith-judgment-ai',
          order: 2,
          title: 'علم الجرح والتعديل',
          titleEn: 'Science of Jarh & Ta\'dil (Narrator Criticism)',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'مراتب ألفاظ التعديل والتجريح عند ابن أبي حاتم وابن حجر، وضوابط تقديم الجرح على التعديل وقواعد البيانات المعيارية.',
          sections: [
            {
              id: 'sec-hj2-1',
              title: 'خوارزمية موازنة أقوال أئمة الجرح والتعديل',
              body: 'قاعدة: الجرح المفسر يقدم على التعديل المجمل، ومعالجة تعارض الأقوال عبر خوارزميات الترجيح المعتمدة عند المحدثين.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hj2',
              lessonId: 'l-hj-2',
              title: 'علم الجرح والتعديل: القواعد والضوابط والمصطلحات',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.6 MB',
              pageCount: 35
            }
          ],
          videos: [
            {
              id: 'vid-hj2',
              lessonId: 'l-hj-2',
              title: 'ضوابط علم الجرح والتعديل وتمثيلها في النظم الخبيرة',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '35:40',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hj2',
              lessonId: 'l-hj-2',
              title: 'تسجيل صوتي: قواعد تقديم الجرح على التعديل وضوابط النقاد',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '32:50',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        },
        {
          id: 'l-hj-3',
          subjectId: 's2-hadith-judgment-ai',
          order: 3,
          title: 'علم دراسة الأسانيد',
          titleEn: 'Isnad Chain Analysis & Network Verification',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'تحليل صيغ الأداء (حدثنا، أخبرنا، عن، أن)، تدليس الرواة، والإرسال الخفي ورسم الأشجار الإسنادية التفاعلية.',
          sections: [
            {
              id: 'sec-hj3-1',
              title: 'كشف الانقطاع الخفي بالتحليل الإحصائي لتاريخ المواليد والوفيات',
              body: 'توظيف بيانات المعاصرة واللقاء بين الرواة للتثبت الآلي من اتصال السند أو ثبوت الإرسال والتدليس.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hj3',
              lessonId: 'l-hj-3',
              title: 'منهج دراسة الأسانيد والتحقق من الاتصال والانقطاع',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.2 MB',
              pageCount: 30
            }
          ],
          videos: [
            {
              id: 'vid-hj3',
              lessonId: 'l-hj-3',
              title: 'دراسة الأسانيد واكتشاف العلل الخفية بالذكاء الاصطناعي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '38:10',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hj3',
              lessonId: 'l-hj-3',
              title: 'شرح صوتي: صيغ الأداء وكشف الانقطاع الخفي في السند',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '34:15',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        },
        {
          id: 'l-hj-4',
          subjectId: 's2-hadith-judgment-ai',
          order: 4,
          title: 'علم التخريج ودراسة الأسانيد',
          titleEn: 'Takhrij Methodology & Computer-Assisted Research',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'طرق التخريج الخمسة: بطرف الحديث، بالراوي الأعلى، بالموضوع، باللفظ، أو بالصفة، والارتقاء بها إلى محركات التخريج الذكية.',
          sections: [
            {
              id: 'sec-hj4-1',
              title: 'التخريج الآلي ومقارنة الطرق',
              body: 'خوارزميات تتبع المتابعات التامة والقاصرة والشواهد اللفظية والمعنوية للحكم على الحديث بالصحة أو الحسن لغيره.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hj4',
              lessonId: 'l-hj-4',
              title: 'أصول التخريج ودراسة الأسانيد في البيئة الرقمية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.9 MB',
              pageCount: 40
            }
          ],
          videos: [
            {
              id: 'vid-hj4',
              lessonId: 'l-hj-4',
              title: 'طرق التخريج وتوظيف المنصات الرقمية الحديثية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '33:00',
              speaker: 'د . عبد الكريم خلفي'
            }
          ],
          audios: [
            {
              id: 'aud-hj4',
              lessonId: 'l-hj-4',
              title: 'محاضرة صوتية: منهجية التخريج وجمع الطرق للدكتور عبد الكريم خلفي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '31:40',
              speaker: 'د . عبد الكريم خلفي'
            }
          ]
        }
      ]
    },
    {
      id: 's2-comparative-fiqh-tarjih',
      semesterId: 'sem-2',
      code: 'SDI-203',
      title: 'الفقه المقارن والترجيح الآلي',
      titleEn: 'Comparative Fiqh & Automated Legal Weighting',
      description: 'نشأة المنهج المقارن، المصطلحات الفقهية المشتركة، معايير الموازنة بين المذاهب، ومنهجية النقد في "المغني" و"بداية المجتهد".',
      professor: 'د . جعفر أبو القاسم',
      professorTitle: 'أستاذ الفقه المقارن والنوازل المعاصرة',
      credits: 5,
      lessons: [
        {
          id: 'l-cf-1',
          subjectId: 's2-comparative-fiqh-tarjih',
          order: 1,
          title: 'نشأة المنهج المقارن في الفقه الإسلامي',
          titleEn: 'Genesis of Comparative Fiqh Methodology',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'ظهور أدبيات الخلاف الفقهي والجدل المذهبي، وتطور التأليف في الفقه المقارن من أدب الخلاف إلى الفقه المقارن المنهجي.',
          sections: [
            {
              id: 'sec-cf1-1',
              title: 'مراحل التدوين في الفقه المقارن',
              body: 'من كتاب اختلاف الفقهاء للمروزي والطبري إلى كتب الخلاف العالي كـ "المجموع" للنووي و"المغني" لابن قدامة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-cf1',
              lessonId: 'l-cf-1',
              title: 'تاريخ ونشأة المنهج المقارن في الفقه الإسلامي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.8 MB',
              pageCount: 28
            }
          ],
          videos: [
            {
              id: 'vid-cf1',
              lessonId: 'l-cf-1',
              title: 'محاضرة في نشأة الفقه المقارن وضوابطه التأصيلية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '31:20',
              speaker: 'د . جعفر أبو القاسم'
            }
          ],
          audios: [
            {
              id: 'aud-cf1',
              lessonId: 'l-cf-1',
              title: 'محاضرة صوتية: نشأة المنهج المقارن وتطور أدبيات الخلاف',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '28:50',
              speaker: 'د . جعفر أبو القاسم'
            }
          ]
        },
        {
          id: 'l-cf-2',
          subjectId: 's2-comparative-fiqh-tarjih',
          order: 2,
          title: 'المصطلحات الفقهية المشتركة وأثرها في صياغة الحكم المقارن',
          titleEn: 'Shared Terminology in Comparative Legal Verdicts',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'تحديد الفروق الدلالية للمصطلح الواحد بين المذاهب الأربعة (كالفرض والواجب، العقد والوعد، الكراهة التحريمية والتنزيهية).',
          sections: [
            {
              id: 'sec-cf2-1',
              title: 'توحيد المعجم الدلالي المقارن',
              body: 'بناء معجم مصطلحي حوسبي يقابل بين اصطلاحات الحنفية والمالكية والشافعية والحنابلة لتفادي سوء الفهم في الترجيح.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-cf2',
              lessonId: 'l-cf-2',
              title: 'المصطلحات الفقهية المشتركة والخلاف اللفظي والمعنوي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.2 MB',
              pageCount: 34
            }
          ],
          videos: [
            {
              id: 'vid-cf2',
              lessonId: 'l-cf-2',
              title: 'تحليل المصطلحات الفقهية المشتركة في الفقه المقارن',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '33:40',
              speaker: 'د . جعفر أبو القاسم'
            }
          ],
          audios: [
            {
              id: 'aud-cf2',
              lessonId: 'l-cf-2',
              title: 'تسجيل صوتي: ضبط المصطلح الفقهي المشترك وأثره في الترجيح',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '30:15',
              speaker: 'د . جعفر أبو القاسم'
            }
          ]
        },
        {
          id: 'l-cf-3',
          subjectId: 's2-comparative-fiqh-tarjih',
          order: 3,
          title: 'معايير الموازنة بين المذاهب: دراسة في أدبيات الخلاف العالي',
          titleEn: 'Criteria for Comparative Weighting in Advanced Fiqh',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'قواعد الترجيح الأصولية: قوة الدليل، موافقة المقاصد العامة، رعاية المصالح المعتبرة، ومراعاة يسر الشريعة ورفع الحرج.',
          sections: [
            {
              id: 'sec-cf3-1',
              title: 'نمذجة معايير الترجيح الخوارزمية',
              body: 'ترتيب الأدلة من قطعي الثبوت والدلالة إلى ظني الثبوت والدلالة، ووزن أدلة النقل والعقل والمصلحة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-cf3',
              lessonId: 'l-cf-3',
              title: 'معايير الترجيح الأصولي بين المذاهب الفقهية',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.7 MB',
              pageCount: 40
            }
          ],
          videos: [
            {
              id: 'vid-cf3',
              lessonId: 'l-cf-3',
              title: 'معايير الموازنة والترجيح بين الأدلة والأقوال',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '37:15',
              speaker: 'د . جعفر أبو القاسم'
            }
          ],
          audios: [
            {
              id: 'aud-cf3',
              lessonId: 'l-cf-3',
              title: 'شرح صوتي: معايير الموازنة بين المذاهب في ضوء مقاصد الشريعة',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '35:00',
              speaker: 'د . جعفر أبو القاسم'
            }
          ]
        },
        {
          id: 'l-cf-4',
          subjectId: 's2-comparative-fiqh-tarjih',
          order: 4,
          title: 'منهجية النقد والاعتراض في كتب الخلاف: "المغني" و"بداية المجتهد"',
          titleEn: 'Critical Methodology in Al-Mughni & Bidayat al-Mujtahid',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'دراسة تطبيقية على منهج ابن قدامة في "المغني" وابن رشد في "بداية المجتهد ونهاية المقتصد" في بيان أسباب الخلاف وتحرير محل النزاع.',
          sections: [
            {
              id: 'sec-cf4-1',
              title: 'أسباب اختلاف الفقهاء عند ابن رشد',
              body: 'تردد الألفاظ بين الحقيقة والمجاز، تعارض الأقيسة، اختلاف القراءات، وتعاضد أو تعارض الأدلة الشرعية.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-cf4',
              lessonId: 'l-cf-4',
              title: 'منهجية نقد الأدلة في المغني وبداية المجتهد',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.1 MB',
              pageCount: 44
            }
          ],
          videos: [
            {
              id: 'vid-cf4',
              lessonId: 'l-cf-4',
              title: 'تحليل منهجية النقد في كتابي المغني وبداية المجتهد',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '39:50',
              speaker: 'د . جعفر أبو القاسم'
            }
          ],
          audios: [
            {
              id: 'aud-cf4',
              lessonId: 'l-cf-4',
              title: 'محاضرة صوتية: تحليل أسباب الخلاف الفقهي عند ابن رشد وابن قدامة',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '36:20',
              speaker: 'د . جعفر أبو القاسم'
            }
          ]
        }
      ]
    },
    {
      id: 's2-hadith-indexes-databases',
      semesterId: 'sem-2',
      code: 'SDI-204',
      title: 'الكشافات الحديثية وقواعد البيانات الرقمية',
      titleEn: 'Hadith Concordances & Digital Databases',
      description: 'أحاديث الأحكام، دراسة منهجية لكتب أحكام الحديث (ابن دقيق العيد، ابن جماعة، المقدسي، ابن حجر، عبد الحق الإشبيلي) والرقمنة.',
      professor: 'د . إسحاق العمراني',
      professorTitle: 'أستاذ الفقه والحديث الشريف',
      credits: 5,
      lessons: [
        {
          id: 'l-hi-1',
          subjectId: 's2-hadith-indexes-databases',
          order: 1,
          title: 'أحاديث الأحكام وعلاقة الفقه بالسنة',
          titleEn: 'Ahadith of Rulings & Fiqh-Sunnah Symbiosis',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'كيفية استنباط الأحكام الفقهية من المتون الحديثية، وأثر معرفة درجة الحديث في تأسيس الفروع الفقهية.',
          sections: [
            {
              id: 'sec-hi1-1',
              title: 'أثر علم الحديث في خلاف الفقهاء',
              body: 'هل الخلاف ناشئ عن عدم بلوغ الحديث، أو بلوغه مع عدم ثبوته، أو ثبوته مع وجود معارض راجح كالقرآن أو القياس الجلي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hi1',
              lessonId: 'l-hi-1',
              title: 'علاقة الفقه بالسنة وأحاديث الأحكام',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.0 MB',
              pageCount: 32
            }
          ],
          videos: [
            {
              id: 'vid-hi1',
              lessonId: 'l-hi-1',
              title: 'أحاديث الأحكام وبناء الأحكام الفقهية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '32:30',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-hi1',
              lessonId: 'l-hi-1',
              title: 'محاضرة صوتية: أحاديث الأحكام وعلاقة الفقه بالسنة النبوية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '30:00',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        },
        {
          id: 'l-hi-2',
          subjectId: 's2-hadith-indexes-databases',
          order: 2,
          title: 'دراسة منهجية لأربعة كتب حديثية في الأحكام',
          titleEn: 'Methodological Study of Four Core Ahkam Hadith Books',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'الإلمام لابن دقيق العيد، الإعلام لابن جماعة، كفاية المستقنع (الانتصار) للمقدسي، وبلوغ المرام لابن حجر العسقلاني.',
          sections: [
            {
              id: 'sec-hi2-1',
              title: 'مقارنة مناهج مصنفي أحكام الحديث',
              body: 'دراسة تحليلية لطرق عزو الأحاديث، بيان درجتها، وإبراز استدلالات الفقهاء بها في المذاهب الأربعة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hi2',
              lessonId: 'l-hi-2',
              title: 'دراسة منهجية مقارنة لأهم أربعة كتب في أحاديث الأحكام',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '4.8 MB',
              pageCount: 50
            }
          ],
          videos: [
            {
              id: 'vid-hi2',
              lessonId: 'l-hi-2',
              title: 'دراسة مقارنة لكتب أحاديث الأحكام الأربعة الكبرى',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '36:40',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-hi2',
              lessonId: 'l-hi-2',
              title: 'تسجيل صوتي: مناهج ابن حجر وابن دقيق العيد في أحاديث الأحكام',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '34:10',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        },
        {
          id: 'l-hi-3',
          subjectId: 's2-hadith-indexes-databases',
          order: 3,
          title: 'دراسة منهجية لكتب عبد الحق الإشبيلي وعمدة الأحكام',
          titleEn: 'Al-Ishbili & Umdat al-Ahkam by Al-Maqdisi',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'الأحكام الصغرى والوسطى والكبرى لعبد الحق الإشبيلي، وعمدة الأحكام عن سيد الأنام للحافظ عبد الغني المقدسي.',
          sections: [
            {
              id: 'sec-hi3-1',
              title: 'منهج الإشبيلي في نقد أحاديث الأحكام',
              body: 'العناية بنقد علل الحديث وتخريجه وبيان الروايات المعتمدة عند المالكية والمحدثين.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-hi3',
              lessonId: 'l-hi-3',
              title: 'منهج عبد الحق الإشبيلي والمقدسي في أحاديث الأحكام',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.4 MB',
              pageCount: 36
            }
          ],
          videos: [
            {
              id: 'vid-hi3',
              lessonId: 'l-hi-3',
              title: 'دراسة كتب الإشبيلي وعمدة الأحكام للمقدسي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '32:10',
              speaker: 'د . إسحاق العمراني'
            }
          ],
          audios: [
            {
              id: 'aud-hi3',
              lessonId: 'l-hi-3',
              title: 'شرح صوتي: عمدة الأحكام والأحكام الصغرى للإشبيلي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '29:40',
              speaker: 'د . إسحاق العمراني'
            }
          ]
        }
      ]
    },
    {
      id: 's2-ai-ethics-sem2',
      semesterId: 'sem-2',
      code: 'SDI-205',
      title: 'أخلاقيات الذكاء الاصطناعي',
      titleEn: 'Artificial Intelligence Ethics & Governance',
      description: 'أخلاقيات الخوارزميات، الحوكمة الرقمية، المساءلة، ومنع التحيز والتمييز في البيئات الذكية.',
      professor: 'د . مولاي عبد الله قاسمي',
      professorTitle: 'أصول التعامل مع الذكاء الاصطناعي',
      credits: 5,
      lessons: [
        {
          id: 'l-ae-1',
          subjectId: 's2-ai-ethics-sem2',
          order: 1,
          title: 'حوكمة الذكاء الاصطناعي ومبادئ الشفافية والمساءلة',
          titleEn: 'AI Governance, Transparency & Accountability',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'المواثيق الدولية لأخلاقيات الذكاء الاصطناعي (اليونسكو، الاتحاد الأوروبي) ومقاربتها مع القيم الإسلامية.',
          sections: [
            {
              id: 'sec-ae1-1',
              title: 'مبدأ الشفافية وقابلية التفسير (Explainability)',
              body: 'حق الأفراد في فهم الأسس والبيانات التي بنت عليها الآلة قرارها، وربط ذلك بمبدأ العدالة وبيان البينات في القضاء الإسلامي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-ae1',
              lessonId: 'l-ae-1',
              title: 'حوكمة الذكاء الاصطناعي ومبادئ الشفافية في الشريعة والقانون',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.9 MB',
              pageCount: 30
            }
          ],
          videos: [
            {
              id: 'vid-ae1',
              lessonId: 'l-ae-1',
              title: 'حوكمة الذكاء الاصطناعي وقابلية التفسير الخوارزمي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '31:40',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ],
          audios: [
            {
              id: 'aud-ae1',
              lessonId: 'l-ae-1',
              title: 'محاضرة صوتية: حوكمة الذكاء الاصطناعي ومواثيق الشفافية الدولية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '28:15',
              speaker: 'د . مولاي عبد الله قاسمي'
            }
          ]
        }
      ]
    },
    {
      id: 's2-entrepreneurship-comm',
      semesterId: 'sem-2',
      code: 'SDI-206',
      title: 'الثقافة المقاولاتية وتقنيات التواصل',
      titleEn: 'Entrepreneurship Culture & Communication Techniques',
      description: 'بناء المشاريع الرقمية في الاقتصاد الإسلامي والتقنية القانونية (LegalTech & Islamic FinTech) ومهارات التواصل العلمي.',
      professor: 'د . علي ناصري',
      professorTitle: 'أستاذ الاقتصاد والتدبير وثقافة المقاولة',
      credits: 5,
      lessons: [
        {
          id: 'l-ep-1',
          subjectId: 's2-entrepreneurship-comm',
          order: 1,
          title: 'المقاولاتية الرقمية والابتكار في الاقتصاد الإسلامي',
          titleEn: 'Digital Entrepreneurship & Innovation in Islamic Economy',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 45,
          summary: 'نماذج الأعمال (Business Model Canvas)، تمويل المشاريع الناشئة، وبناء منصات الخدمات الشرعية الذكية.',
          sections: [
            {
              id: 'sec-ep1-1',
              title: 'المشاريع الناشئة في مجال التكنولوجيا الشرعية (Sharia-Tech)',
              body: 'استكشاف الفرص الاستثمارية في التدقيق الشرعي الآلي، وحساب المواريث والزكاة الذكي، والمنصات التعليمية المتقدمة.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-ep1',
              lessonId: 'l-ep-1',
              title: 'دليل المقاولاتية الرقمية لطلبة ماستر الشريعة والابتكار',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '2.7 MB',
              pageCount: 28
            }
          ],
          videos: [
            {
              id: 'vid-ep1',
              lessonId: 'l-ep-1',
              title: 'المقاولاتية الرقمية وإطلاق المشاريع الذكية',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '29:30',
              speaker: 'د . علي ناصري'
            }
          ],
          audios: [
            {
              id: 'aud-ep1',
              lessonId: 'l-ep-1',
              title: 'محاضرة صوتية: ثقافة ريادة الأعمال والمقاولات الرقمية الشرعية',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '27:20',
              speaker: 'د . علي ناصري'
            }
          ]
        }
      ]
    },
    {
      id: 's2-research-methodology',
      semesterId: 'sem-2',
      code: 'SDI-207',
      title: 'منهجية البحث العلمي',
      titleEn: 'Academic Research Methodology',
      description: 'أصول إعداد الأطروحات، صياغة الإشكالية، التحقيق الرقمي للمخطوطات، وتوثيق المراجع وفق المعايير الأكاديمية الدولية.',
      professor: 'د . المدني الهرموش',
      professorTitle: 'أستاذ مناهج البحث العلمي والدراسات الإسلامية',
      credits: 5,
      lessons: [
        {
          id: 'l-rm-1',
          subjectId: 's2-research-methodology',
          order: 1,
          title: 'منهجية البحث العلمي في الدراسات الشرعية الرقمية',
          titleEn: 'Scientific Research Methodology in Sharia & Digital Studies',
          researcherStudent: 'الطالب(ة) الباحث(ة)',
          durationMinutes: 50,
          summary: 'بناء الإشكالية، صياغة الفرضيات، استخدام المنهج الوصفي والتحليلي والمقارن، والأمانة العلمية في عصر الذكاء الاصطناعي.',
          sections: [
            {
              id: 'sec-rm1-1',
              title: 'خطوات إنجاز البحث الجامعي الرصين',
              body: 'تحديد خطة البحث، تصنيف المصادر والمراجع، نقد الوثائق، وتجنب الانتحال العلمي (Plagiarism) المدعوم بالذكاء الاصطناعي.',
              type: 'text'
            }
          ],
          pdfs: [
            {
              id: 'pdf-rm1',
              lessonId: 'l-rm-1',
              title: 'الدليل المنهجي للبحث العلمي في العلوم الشرعية والابتكار الرقمي',
              fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              size: '3.6 MB',
              pageCount: 38
            }
          ],
          videos: [
            {
              id: 'vid-rm1',
              lessonId: 'l-rm-1',
              title: 'محاضرة: مناهج البحث العلمي وضوابط التوثيق الأكاديمي',
              youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              duration: '35:20',
              speaker: 'د . المدني الهرموش'
            }
          ],
          audios: [
            {
              id: 'aud-rm1',
              lessonId: 'l-rm-1',
              title: 'محاضرة صوتية: منهجية البحث العلمي وأخلاقيات التوثيق الأكاديمي',
              audioUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
              duration: '32:00',
              speaker: 'د . المدني الهرموش'
            }
          ]
        }
      ]
    }
  ]
};
