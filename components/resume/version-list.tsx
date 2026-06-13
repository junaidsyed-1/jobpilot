"use client";

import { useState } from "react";
import {
    FileText,
    CheckCircle,
    Clock,
    ChevronRight,
    Loader2,
} from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ResumeVersion } from "@/types/database";

interface VersionListProps {
    versions: ResumeVersion[];
    currentVersionId: string | null;
    approvedVersionId: string | null;
    onVersionSelect: (version: ResumeVersion) => void;
    isLoading?: boolean;
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function VersionList({
    versions,
    currentVersionId,
    approvedVersionId,
    onVersionSelect,
    isLoading = false,
}: VersionListProps) {
    const [selectedId, setSelectedId] = useState<string | null>(currentVersionId);

    const handleSelect = (version: ResumeVersion) => {
        setSelectedId(version.id);
        onVersionSelect(version);
    };

    if (versions.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="size-4" />
                        Resume Versions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        No resume versions yet. Tailor your resume to create the first
                        version.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="size-4" />
                    Resume Versions
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Version</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {versions.map((version) => {
                            const isSelected = selectedId === version.id;
                            const isApproved = approvedVersionId === version.id;
                            const isCurrent = currentVersionId === version.id;

                            return (
                                <TableRow
                                    key={version.id}
                                    className={
                                        isSelected
                                            ? "bg-muted/50 cursor-pointer"
                                            : "cursor-pointer hover:bg-muted/30"
                                    }
                                    onClick={() => handleSelect(version)}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <FileText className="size-4 text-muted-foreground" />
                                            <span className="font-medium">
                                                v{version.version_number}
                                            </span>
                                            {isCurrent && (
                                                <Badge variant="secondary" className="text-xs">
                                                    Current
                                                </Badge>
                                            )}
                                            {isApproved && (
                                                <Badge variant="default" className="text-xs">
                                                    <CheckCircle className="size-3 mr-1" />
                                                    Approved
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="size-4" />
                                            {formatDate(version.created_at)}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {isApproved ? (
                                            <Badge
                                                variant="default"
                                                className="bg-green-500/10 text-green-600 dark:text-green-400"
                                            >
                                                <CheckCircle className="size-3 mr-1" />
                                                Approved
                                            </Badge>
                                        ) : isCurrent ? (
                                            <Badge variant="secondary">In Review</Badge>
                                        ) : (
                                            <Badge variant="outline">Draft</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <ChevronRight className="size-4 text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
