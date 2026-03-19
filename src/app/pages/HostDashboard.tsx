import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Users, Trophy, Clock, ChevronRight, X } from "lucide-react";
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
  {
    id: 4,
    question: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
    correctAnswer: 1,
  },
  {
    id: 5,
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    correctAnswer: 3,
  },
];

export function HostDashboard() {
  const { sessionCode } = useParams();
  const navigate = useNavigate();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [participants, setParticipants] = useState<Participant[]>([]);

  useEffect(() => {
    if (sessionCode) {
      socket.emit("create_session", { sessionCode });

      socket.on("leaderboard_update", (updatedParticipants) => {
        setParticipants(updatedParticipants);
      });

      return () => {
        socket.emit("end_session", { sessionCode });
        socket.off("leaderboard_update");
      };
    }
  }, [sessionCode]);

  const currentQuestion = mockQuestions[currentQuestionIndex];
  const totalQuestions = mockQuestions.length;
  const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (timeLeft === 0) {
      setIsTimerRunning(false);
    }
  }, [timeLeft, isTimerRunning]);

  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeLeft(30);
      setIsTimerRunning(true);
      
      socket.emit("next_question", {
        sessionCode,
        questionData: mockQuestions[currentQuestionIndex + 1]
      });
    }
  };

  const handleEndSession = () => {
    if (confirm("Are you sure you want to end this session?")) {
      socket.emit("end_session", { sessionCode });
      navigate("/");
    }
  };

  const answeredCount = participants.filter(p => p.answered).length;
  const timerPercent = (timeLeft / 30) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div>
                <p className="text-sm text-gray-500 mb-1">Session Code</p>
                <p className="text-2xl font-bold text-blue-600 tracking-wider">{sessionCode}</p>
              </div>
              
              <div className="h-12 w-px bg-gray-200"></div>
              
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Participants</p>
                  <p className="text-xl font-semibold text-gray-900">{participants.length}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Answered</p>
                  <p className="text-xl font-semibold text-gray-900">{answeredCount}/{participants.length}</p>
                </div>
              </div>
            </div>

            <Button
              onClick={handleEndSession}
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 rounded-xl h-10"
            >
              <X className="w-4 h-4 mr-2" />
              End Session
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Quiz Progress</p>
              <p className="text-sm font-medium text-gray-900">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </p>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Question Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
              <div className="mb-6">
                <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
                  <Clock className="w-4 h-4" />
                  <span>{timeLeft}s remaining</span>
                </div>
                
                <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-6 transition-all hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500 text-white rounded-xl flex items-center justify-center font-semibold">
                        {String.fromCharCode(65 + index)}
                      </div>
                      <p className="text-lg text-gray-900">{option}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timer Bar */}
            <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700">Time Remaining</p>
                <p className="text-sm font-bold text-gray-900">{timeLeft}s</p>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 rounded-full ${
                    timeLeft > 20 ? "bg-green-500" : timeLeft > 10 ? "bg-yellow-500" : "bg-red-500"
                  }`}
                  style={{ width: `${timerPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Action Button */}
            <Button
              onClick={handleNextQuestion}
              disabled={currentQuestionIndex >= totalQuestions - 1}
              className="w-full h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 text-lg font-semibold transition-all"
            >
              {currentQuestionIndex < totalQuestions - 1 ? (
                <>
                  Next Question
                  <ChevronRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  <Trophy className="w-5 h-5 mr-2" />
                  Show Final Results
                </>
              )}
            </Button>
          </div>

          {/* Leaderboard Panel */}
          <div className="lg:col-span-1">
            <Leaderboard participants={participants} />
          </div>
        </div>
      </div>
    </div>
  );
}
