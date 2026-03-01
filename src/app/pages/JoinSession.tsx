import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { GraduationCap } from "lucide-react";

export function JoinSession() {
  const navigate = useNavigate();
  const [sessionCode, setSessionCode] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [isHost, setIsHost] = useState(false);

  const handleJoin = () => {
    if (sessionCode.trim() && participantName.trim()) {
      if (isHost) {
        navigate(`/host/${sessionCode}`);
      } else {
        navigate(`/participant/${sessionCode}`, { state: { name: participantName } });
      }
    }
  };

  const handleCreateSession = () => {
    const newSessionCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    navigate(`/host/${newSessionCode}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-2xl mb-4 shadow-lg">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">EduAid</h1>
          <p className="text-gray-600">Interactive Quiz Experience</p>
        </div>

        {/* Join Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="sessionCode" className="text-sm font-medium text-gray-700">
                Session Code
              </Label>
              <Input
                id="sessionCode"
                type="text"
                placeholder="Enter code"
                value={sessionCode}
                onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                className="h-12 text-center text-lg tracking-wider font-semibold rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                maxLength={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="participantName" className="text-sm font-medium text-gray-700">
                Your Name
              </Label>
              <Input
                id="participantName"
                type="text"
                placeholder="Enter your name"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-xl">
              <input
                type="checkbox"
                id="isHost"
                checked={isHost}
                onChange={(e) => setIsHost(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <Label htmlFor="isHost" className="text-sm text-gray-700 cursor-pointer">
                I'm the host
              </Label>
            </div>

            <Button
              onClick={handleJoin}
              disabled={!sessionCode.trim() || !participantName.trim()}
              className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 transition-all"
            >
              Join Session
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or</span>
              </div>
            </div>

            <Button
              onClick={handleCreateSession}
              variant="outline"
              className="w-full h-12 border-2 border-blue-500 text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
            >
              Create New Session
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Professional quiz platform for modern classrooms
        </p>
      </div>
    </div>
  );
}
