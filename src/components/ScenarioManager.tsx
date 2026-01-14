'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SavedScenario, ModelInputs, generateId } from '@/lib/model';

interface ScenarioManagerProps {
  currentInputs: ModelInputs;
  onLoadScenario: (inputs: ModelInputs) => void;
}

const STORAGE_KEY = 'egypt-investment-scenarios';

export function ScenarioManager({ currentInputs, onLoadScenario }: ScenarioManagerProps) {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [scenarioName, setScenarioName] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        const scenariosWithDates = parsed.map((s: SavedScenario) => ({
          ...s,
          inputs: {
            ...s.inputs,
            startDate: new Date(s.inputs.startDate),
          },
        }));
        setScenarios(scenariosWithDates);
      } catch {
        console.error('Failed to parse saved scenarios');
      }
    }
  }, []);

  const saveScenarios = (newScenarios: SavedScenario[]) => {
    setScenarios(newScenarios);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newScenarios));
  };

  const handleSave = () => {
    if (!scenarioName.trim()) return;

    const newScenario: SavedScenario = {
      id: generateId(),
      name: scenarioName.trim(),
      timestamp: Date.now(),
      inputs: currentInputs,
    };

    saveScenarios([newScenario, ...scenarios]);
    setScenarioName('');
  };

  const handleLoad = (scenario: SavedScenario) => {
    onLoadScenario(scenario.inputs);
  };

  const handleDelete = (id: string) => {
    saveScenarios(scenarios.filter((s) => s.id !== id));
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  if (!isClient) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Saved Scenarios</CardTitle>
        <CardDescription>Save and load different investment scenarios</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Scenario name..."
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          />
          <Button onClick={handleSave} disabled={!scenarioName.trim()}>
            Save
          </Button>
        </div>

        {scenarios.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No saved scenarios yet
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {scenarios.map((scenario) => (
              <div
                key={scenario.id}
                className="flex items-center justify-between p-2 rounded-md border bg-muted/30"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate">{scenario.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTimestamp(scenario.timestamp)}
                  </p>
                </div>
                <div className="flex gap-1 ml-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLoad(scenario)}
                  >
                    Load
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(scenario.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
