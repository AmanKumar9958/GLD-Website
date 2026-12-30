import { useQuery } from '@tanstack/react-query'
import {
  fetchPublishedTests,
  fetchStudentAttempts,
  fetchTestWithQuestions,
  fetchAttemptDetails,
} from '../services/testService'
import {
  fetchPublishedTypingTests,
  fetchStudentTypingAttempts,
  fetchTypingTestById,
  fetchTypingAttemptDetails,
} from '../services/typingService'
import { fetchPublishedDocuments } from '../services/studyMaterialService'

export const queryKeys = {
  publishedTests: ['publishedTests'] as const,
  studentAttempts: (userId?: string) => ['studentAttempts', userId] as const,
  testWithQuestions: (testId?: string) => ['testWithQuestions', testId] as const,
  attemptDetails: (attemptId?: string) => ['attemptDetails', attemptId] as const,
  publishedTypingTests: ['publishedTypingTests'] as const,
  studentTypingAttempts: (userId?: string) => ['studentTypingAttempts', userId] as const,
  typingTest: (testId?: string) => ['typingTest', testId] as const,
  typingAttemptDetails: (attemptId?: string) => ['typingAttemptDetails', attemptId] as const,
  publishedDocuments: ['publishedDocuments'] as const,
}

export function usePublishedTests() {
  return useQuery({
    queryKey: queryKeys.publishedTests,
    queryFn: fetchPublishedTests,
  })
}

export function useStudentAttempts(userId?: string) {
  return useQuery({
    queryKey: queryKeys.studentAttempts(userId),
    queryFn: () => fetchStudentAttempts(userId!),
    enabled: Boolean(userId),
  })
}

export function useTestWithQuestions(testId?: string) {
  return useQuery({
    queryKey: queryKeys.testWithQuestions(testId),
    queryFn: () => fetchTestWithQuestions(testId!),
    enabled: Boolean(testId),
  })
}

export function useAttemptDetails(attemptId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.attemptDetails(attemptId),
    queryFn: () => fetchAttemptDetails(attemptId!),
    enabled: Boolean(attemptId) && enabled,
  })
}

export function usePublishedTypingTests() {
  return useQuery({
    queryKey: queryKeys.publishedTypingTests,
    queryFn: fetchPublishedTypingTests,
  })
}

export function useStudentTypingAttempts(userId?: string) {
  return useQuery({
    queryKey: queryKeys.studentTypingAttempts(userId),
    queryFn: () => fetchStudentTypingAttempts(userId!),
    enabled: Boolean(userId),
  })
}

export function useTypingTestById(testId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.typingTest(testId),
    queryFn: () => fetchTypingTestById(testId!),
    enabled: Boolean(testId) && enabled,
  })
}

export function useTypingAttemptDetails(attemptId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.typingAttemptDetails(attemptId),
    queryFn: () => fetchTypingAttemptDetails(attemptId!),
    enabled: Boolean(attemptId) && enabled,
  })
}

export function usePublishedDocuments() {
  return useQuery({
    queryKey: queryKeys.publishedDocuments,
    queryFn: fetchPublishedDocuments,
  })
}
