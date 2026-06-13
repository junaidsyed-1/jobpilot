"use client";

import { useState } from "react";
import {
    FileText,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Sparkles,
    Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import type { ResumeTailoring } from "@/types/ai";

interface TailorViewProps {
    originalResume: string;
    tailoredResume: ResumeTailoring;
    onApprove: () => void;
    onReject: () => void;
    isApproving?: boolean;
    isRejecting?: boolean;
}

function computeDiff(original: string, tailored: string) {
    const origLines = original.split("\n");
    const tailLines = tailored.split("\n");
    const maxLen = Math.max(origLines.length, tailLines.length);
    const result: { type: "same" | "added" | "removed"; text: string }[] = [];

    for (let i = 0; i < maxLen; i++) {
        const origLine = origLines[i] ?? null;
        const tailLine = tailLines[i] ?? null;

        if (origLine === tailLine) {
            if (origLine !== null) result.push({ type: "same", text: origLine });
        } else {
            if (origLine !== null) result.push({ type: "removed", text: origLine });
            if (tailLine !== null) result.push({ type: "added", text: tailLine });
        }
    }
    return result;
}

export function TailorView({
    originalResume,
    tailoredResume,
    onApprove,
    onReject,
    isApproving = false,
    isRejecting = false,
}: TailorViewProps) {
    const [showDiff, setShowDiff] = useState(false);

    const hasGaps = tailoredResume.gaps_identified.length > 0;
    const hasMatchedSkills = tailoredResume.highlighted_skills.length > 0;
    const hasMatchedExperience = tailoredResume.matched_experience.length > 0;

    const diff = computeDiff(originalResume, tailoredResume.tailored_resume_text);

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="size-4" />
                        Resume Tailoring Results
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                                Show differences only
                            </span>
                            <Switch
                                checked={showDiff}
                                onCheckedChange={setShowDiff}
                                aria-label="Show differences only"
                                size="sm"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onReject}
                                disabled={isApproving || isRejecting}
                            >
                                {isRejecting ? (
                                    <>
                                        <Loader2 className="size-4 mr-2 animate-spin" />
                                        Rejecting...
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="size-4 mr-2" />
                                        Reject
                                    </>
                                )}
                            </Button>
                            <Button
                                size="sm"
                                onClick={onApprove}
                                disabled={isApproving || isRejecting}
                            >
                                {isApproving ? (
                                    <>
                                        <Loader2 className="size-4 mr-2 animate-spin" />
                                        Approving...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="size-4 mr-2" />
                                        Approve
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {showDiff ? (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Sparkles className="size-4" />
                            Differences
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <pre className="whitespace-pre-wrap text-sm bg-muted/50 rounded-lg p-4 font-mono">
                            {diff.map((line, i) => {
                                if (line.type === "added") {
                                    return (
                                        <span key={i} className="text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30" aria-label="Added line">
                                            + {line.text}
                                        </span>
                                    );
                                }
                                if (line.type === "removed") {
                                    return (
                                        <span key={i} className="text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30" aria-label="Removed line">
                                            - {line.text}
                                        </span>
                                    );
                                }
                                return (
                                    <span key={i} className="text-muted-foreground">
                                        {line.text}
                                    </span>
                                );
                            })}
                        </pre>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <FileText className="size-4" />
                                Original Resume
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none">
                                <pre className="whitespace-pre-wrap text-sm bg-muted/50 rounded-lg p-4 font-mono">
                                    {originalResume}
                                </pre>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Sparkles className="size-4" />
                                Tailored Resume
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none">
                                <pre className="whitespace-pre-wrap text-sm bg-muted/50 rounded-lg p-4 font-mono">
                                    {tailoredResume.tailored_resume_text}
                                </pre>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">ATS Keyword Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Tabs defaultValue="included" className="w-full">
                        <TabsList className="w-full">
                            <TabsTrigger value="included" className="flex-1">
                                Included Keywords
                            </TabsTrigger>
                            <TabsTrigger value="missing" className="flex-1">
                                Missing Keywords
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="included" className="space-y-3">
                            {hasMatchedSkills ? (
                                <div className="flex flex-wrap gap-2">
                                    {tailoredResume.highlighted_skills.map((skill, index) => (
                                        <Badge key={index} variant="default">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No keywords highlighted
                                </p>
                            )}
                            {hasMatchedExperience && (
                                <div className="mt-4">
                                    <h4 className="text-sm font-medium mb-2">
                                        Matched Experience
                                    </h4>
                                    <ul className="space-y-1">
                                        {tailoredResume.matched_experience.map((exp, index) => (
                                            <li
                                                key={index}
                                                className="text-sm flex items-start gap-2"
                                            >
                                                <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                                                {exp}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </TabsContent>
                        <TabsContent value="missing" className="space-y-3">
                            {hasGaps ? (
                                <div className="space-y-2">
                                    {tailoredResume.gaps_identified.map((gap, index) => (
                                        <div
                                            key={index}
                                            className="flex items-start gap-2 text-sm"
                                        >
                                            <AlertTriangle className="size-4 text-amber-500 mt-0.5 shrink-0" />
                                            <span>{gap}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No gaps identified
                                </p>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {hasGaps && (
                <Card className="border-amber-500/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base text-amber-600">
                            <AlertTriangle className="size-4" />
                            Honesty Warnings
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {tailoredResume.gaps_identified.map((gap, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-2 text-sm bg-amber-50 dark:bg-amber-950/20 rounded-lg p-3"
                                >
                                    <AlertTriangle className="size-4 text-amber-500 mt-0.5 shrink-0" />
                                    <span>{gap}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-4">
                            Please review these warnings carefully. Misrepresenting your
                            qualifications may harm your job search and professional
                            reputation.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
