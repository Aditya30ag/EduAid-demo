import { Trophy, Medal, Award, Crown } from "lucide-react";

interface Participant {
  id: string;
  name: string;
  score: number;
  answered: boolean;
}

interface LeaderboardProps {
  participants: Participant[];
  highlightId?: string;
}

export function Leaderboard({ participants, highlightId }: LeaderboardProps) {
  const sortedParticipants = [...participants].sort((a, b) => b.score - a.score);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 0:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 1:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 2:
        return <Award className="w-5 h-5 text-orange-600" />;
      default:
        return null;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 0:
        return "bg-yellow-500 text-white";
      case 1:
        return "bg-gray-400 text-white";
      case 2:
        return "bg-orange-600 text-white";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100 h-fit sticky top-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
          <Trophy className="w-5 h-5 text-yellow-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Leaderboard</h3>
          <p className="text-sm text-gray-500">Top performers</p>
        </div>
      </div>

      <div className="space-y-3">
        {sortedParticipants.map((participant, index) => {
          const isHighlighted = participant.id === highlightId;
          return (
            <div
              key={participant.id}
              className={`p-4 rounded-2xl transition-all ${
                isHighlighted
                  ? "bg-blue-50 border-2 border-blue-500 shadow-md"
                  : "bg-gray-50 border border-gray-100"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${getRankBadgeColor(
                      index
                    )}`}
                  >
                    {getRankIcon(index) || index + 1}
                  </div>
                  <div>
                    <p
                      className={`font-semibold ${
                        isHighlighted ? "text-blue-900" : "text-gray-900"
                      }`}
                    >
                      {participant.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {participant.answered ? (
                        <span className="text-green-600 font-medium">✓ Answered</span>
                      ) : (
                        <span className="text-gray-400">Waiting...</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-bold ${
                      isHighlighted ? "text-blue-600 text-lg" : "text-gray-900"
                    }`}
                  >
                    {participant.score}
                  </p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sortedParticipants.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-400">No participants yet</p>
        </div>
      )}
    </div>
  );
}
