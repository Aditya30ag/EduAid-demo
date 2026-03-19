import { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router";
import { Button } from "../components/ui/button";
import { Clock, CheckCircle2, Trophy } from "lucide-react";
import { Leaderboard } from "../components/Leaderboard";
import { socket } from "../../core/socket/socket";

interface Participant {
  id: string;
  name: string;
  score: number;
  answered: boolean;
}

const mockQuestions = [
  {
    id: 1,
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Madrid"],
    correctAnswer: 2,
  },
  {
    id: 2,
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correctAnswer: 1,
  },
  {
    id: 3,
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 1,
  },
];

export function ParticipantQuiz() {
  const { sessionCode } = useParams();
  const location = useLocation();
  const participantName = location.state?.name || "Participant";
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [score, setScore] = useState(0);
  const [participantsList, setParticipantsList] = useState<Participant[]>([]);

  const currentQuestion = mockQuestions[currentQuestionIndex];

  useEffect(() => {
    if (sessionCode) {
      socket.emit("join_session", { sessionCode, name: participantName });

      socket.on("question_broadcast", () => {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSubmitted(false);
        setSelectedOption(null);
        setTimeLeft(30);
        setShowLeaderboard(false);
      });

      socket.on("leaderboard_update", (updatedParticipants) => {
        setParticipantsList(updatedParticipants);
      });

      return () => {
        socket.off("question_broadcast");
        socket.off("leaderboard_update");
      };
    }
  }, [sessionCode, participantName]);

  useEffect(() => {
    if (!submitted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, submitted]);

  const handleSubmit = () => {
    if (selectedOption !== null) {
      setSubmitted(true);
      const isCorrect = selectedOption === currentQuestion.correctAnswer;
      const points = isCorrect ? timeLeft * 10 : 0;
      
      if (isCorrect) {
        setScore(score + points);
      }
      
      socket.emit("submit_answer", {
        sessionCode,
        isCorrect,
        points
      });

      setTimeout(() => {
        setShowLeaderboard(true);
      }, 2000);
    }
  };

  const getOptionClassName = (index: number) => {
    if (!submitted) {
      return selectedOption === index
        ? "bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-200"
        : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-md";
    }
    
    if (index === currentQuestion.correctAnswer) {
      return "bg-green-500 text-white border-green-500";
    }
    if (index === selectedOption && index !== currentQuestion.correctAnswer) {
      return "bg-red-500 text-white border-red-500";
    }
    return "bg-gray-100 border-gray-200 opacity-50";
  };

  const timerPercent = (timeLeft / 30) * 100;

  if (showLeaderboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-500 rounded-2xl mb-4 shadow-lg">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Current Standings</h2>
            <p className="text-gray-600">Waiting for next question...</p>
          </div>
          <Leaderboard participants={participantsList} highlightId={socket.id || ""} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Session</p>
              <p className="text-lg font-bold text-blue-600 tracking-wider">{sessionCode}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Your Score</p>
              <p className="text-lg font-bold text-gray-900">{score} pts</p>
            </div>
            <div className="flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full">
              <Clock className="w-4 h-4" />
              <span className="font-semibold">{timeLeft}s</span>
            </div>
          </div>
        </div>

        {/* Timer Bar */}
        <div className="mb-6">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                timeLeft > 20 ? "bg-green-500" : timeLeft > 10 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${timerPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 border border-gray-100">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !submitted && setSelectedOption(index)}
                disabled={submitted}
                className={`w-full border-2 rounded-2xl p-5 transition-all ${getOptionClassName(
                  index
                )}`}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-semibold flex-shrink-0 ${
                      submitted && index === currentQuestion.correctAnswer
                        ? "bg-white text-green-500"
                        : submitted && index === selectedOption && index !== currentQuestion.correctAnswer
                        ? "bg-white text-red-500"
                        : selectedOption === index && !submitted
                        ? "bg-white text-blue-500"
                        : "bg-blue-500 text-white"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </div>
                  <p className="text-lg font-medium text-left">{option}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button or Confirmation */}
        {!submitted ? (
          <Button
            onClick={handleSubmit}
            disabled={selectedOption === null}
            className="w-full h-16 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200 text-xl font-semibold transition-all disabled:bg-gray-300 disabled:shadow-none"
          >
            Submit Answer
          </Button>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="text-center">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
                  selectedOption === currentQuestion.correctAnswer
                    ? "bg-green-500"
                    : "bg-red-500"
                }`}
              >
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedOption === currentQuestion.correctAnswer
                  ? "Correct! 🎉"
                  : "Not quite right"}
              </h3>
              <p className="text-gray-600 mb-4">
                {selectedOption === currentQuestion.correctAnswer
                  ? `You earned ${timeLeft * 10} points!`
                  : "Better luck on the next question!"}
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                <div className="animate-pulse w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Waiting for next question...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
