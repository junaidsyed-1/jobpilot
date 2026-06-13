"use client";

import { Check, X, AlertTriangle, Target, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobScore } from "@/types/database";

interface ScorePanelProps {
    score: JobScore | null;
    matchReasons?: string[];
    missingSkills?: string[];
    riskFlags?: string[];
    resumeAngle?: string;
    priority?: "low" | "medium" | "high" | "critical";
}

function getScoreColor(score: number | null | undefined): string {
    if (score === null || score === undefined) return "text-muted-foreground";
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
}

function getScoreBgColor(score: number | null | undefined): string {
    if (score === null || score === undefined) return "bg-muted";
    if (score >= 80) return "bg-green-100 dark:bg-green-900/30";
    if (score >= 60) return "bg-amber-100 dark:bg-amber-900/30";
    return "bg-red-100 dark:bg-red-900/30";
}

function getPriorityLabel(priority: string | undefined): string {
    switch (priority) {
        case "critical": return "Critical";
        case "high": return "High";
        case "medium": return "Medium";
        case "low": return "Low";
        default: return "Medium";
    }
}

function getPriorityColor(priority: string | undefined): "default" | "secondary" | "destructive" | "outline" {
    switch (priority) {
        case "critical": return "destructive";
        case "high": return "default";
        case "medium": return "secondary";
        case "low": return "outline";
        default: return "secondary";
    }
}

export function ScorePanel({
    score,
    matchReasons = [],
    missingSkills = [],
    riskFlags = [],
    resumeAngle,
    priority,
}: ScorePanelProps) {
    const overallScore = score?.overall_score ?? null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Target className="size-4" />
                    AI Match Analysis
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-col items-center justify-center py-4">
                    <div className={`inline-flex items-center justify-center rounded-full p-4 ${getScoreBgColor(overallScore)}`}>
                        <span className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>
                            {overallScore !== null ? overallScore : "-"}
                        </span>
                    </div>
                    <span className="text-sm text-muted-foreground mt-2">
                        Overall Match Score
                    </span>
                </div>

                {score?.summary && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium flex items-center gap-2">
                            <TrendingUp className="size-4" />
                            Role Summary
                        </h4>
                        <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                            {score.summary}
                        </p>
                    </div>
                )}

                {matchReasons.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium">Match Reasons</h4>
                        <ul className="space-y-1">
                            {matchReasons.map((reason, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                    <Check className="size-4 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                                    <span>{reason}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {missingSkills.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium">Missing Skills</h4>
                        <div className="flex flex-wrap gap-1.5">
                            {missingSkills.map((skill, index) => (
                                <Badge key={index} variant="outline" className="text-muted-foreground">
                                    <X className="size-3 mr-1" />
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}

                {riskFlags.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium">Risk Flags</h4>
                        <ul className="space-y-1">
                            {riskFlags.map((flag, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                    <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                    <span>{flag}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {resumeAngle && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium">Resume Angle</h4>
                        <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                            {resumeAngle}
                        </p>
                    </div>
                )}

                {priority && (
                    <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-sm text-muted-foreground">Application Priority</span>
                        <Badge variant={getPriorityColor(priority)}>
                            {getPriorityLabel(priority)}
                        </Badge>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}