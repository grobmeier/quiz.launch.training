import { notFound } from 'next/navigation'
import { ExamWrapper } from '@/app/ui/exam/ExamWrapper'
import { catalogue } from '@/app/exams-data/catalogue.js'

export const dynamicParams = false

export function generateStaticParams() {
    return catalogue.map(({ exam }) => ({ examName: exam }))
}

async function getQuiz(params) {
    const { examName } = await params
    const quiz = catalogue.find(({ exam }) => exam === examName)
    if (!quiz) notFound()
    return quiz
}

export async function generateMetadata({ params }) {
    const quiz = await getQuiz(params)
    return {
        title: `${quiz.title} quiz | Launch Training`,
        description: quiz.shortDescription,
        alternates: { canonical: `/exams/${quiz.exam}/` },
    }
}

export default async function Page({ params }) {
    const quiz = await getQuiz(params)
    return (
        <ExamWrapper key={quiz.exam} examName={quiz.exam}>
            <h1>{quiz.title}</h1>
            <p>{quiz.fullDescription}</p>
        </ExamWrapper>
    )
}
