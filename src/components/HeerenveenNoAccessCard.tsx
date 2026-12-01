'use client';

import { useEffect, useState } from 'react';
import { signOut } from 'next-auth/react';
import { Cloud, Heart, LoaderCircle, Video } from 'lucide-react';
import CopyStatementDialog from '@/components/CopyStatementDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/lib/navigation';

/** How long VAR "reviews" before the verdict, long enough to get their hopes up. */
const VAR_REVIEW_MS = 3500;

// Historical facts only (no current-season results), so the screen never goes stale.
// Ajax's title count is as of the end of the 2025–26 season.
const HEAD_TO_HEAD = [
  ['Landstitels', '0', '36'],
  ['European Cups', '0', '4'],
  ['Best league finish', '2nd (1999–00)', '1st, 36 times'],
  ['KNVB Cup', '1 (2009)', 'Lost count'],
] as const;

const APPEAL_ROASTS = [
  'Wrong. VAR checked the trophy cabinet twice.',
  'Wrong. That number is suspiciously close to Ajax’s.',
  'Wrong. Have you tried looking at the table?',
  'Wrong. Hope is not a statistic.',
];

export function confessionText(firstName: string): string {
  return (
    `I, ${firstName}, confess that my head was in the clouds. SC Heerenveen has won ` +
    'zero landstitels. Ajax has won 36, plus four European Cups. A good run is not a title, ' +
    'and the pompeblêden on the shirt are not trophies. I will stop saying "dit jaar wordt ' +
    'het ons jaar" until it actually is, and I will respect the LGD agent. ' +
    'I humbly ask for my access back.'
  );
}

/** The `/no-access` screen for `BLOCKED_EMAILS` entries themed `heerenveen`. */
export default function HeerenveenNoAccessCard({ firstName }: { firstName: string }) {
  const [reviewing, setReviewing] = useState(true);
  const [confessionOpen, setConfessionOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReviewing(false), VAR_REVIEW_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-5 px-6 py-8 text-center">
        {reviewing ? (
          <VarReview />
        ) : (
          <>
            <CloudHead />

            <h1 className="text-2xl font-bold text-balance">Access disallowed: offside.</h1>
            <p className="-mt-2 text-muted-foreground">
              VAR has reviewed the footage, {firstName}. Your head was in the clouds. Heerenveen is
              not winning that much. Ajax is winning that much.
            </p>

            <HeadToHead />
            <Appeal />

            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => setConfessionOpen(true)}>Submit a confession</Button>
              <Button variant="ghost" onClick={() => signOut({ callbackUrl: ROUTES.login })}>
                Sign out
              </Button>
            </div>

            <p className="font-mono text-[11px] text-muted-foreground">
              Error 403: trophy not found.
            </p>
          </>
        )}
      </CardContent>

      <CopyStatementDialog
        open={confessionOpen}
        onOpenChange={setConfessionOpen}
        title={`${firstName}, to confess, copy the text below`}
        statement={confessionText(firstName)}
        copyLabel="Copy confession"
      />
    </Card>
  );
}

function VarReview() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-10">
      <span className="flex size-20 items-center justify-center rounded-full bg-muted">
        <Video className="size-10 text-muted-foreground" />
      </span>
      <p className="text-lg font-semibold">VAR is checking your access…</p>
      <p className="-mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 motion-safe:animate-spin" />
        Possible offside in the build-up
      </p>
    </div>
  );
}

/** A cloud with pompeblêden (the red pond-lily leaves off the Heerenveen badge) drifting into it. */
function CloudHead() {
  return (
    <span className="relative mb-2 flex size-20 items-center justify-center rounded-full bg-sky-500/10">
      <Cloud className="size-10 text-sky-500 motion-safe:animate-bounce-slow" />
      <Heart className="absolute bottom-3 left-3 size-3.5 rotate-[-20deg] fill-red-600 text-red-600" />
      <Heart className="absolute right-2.5 bottom-5 size-3 rotate-[15deg] fill-red-600 text-red-600" />
    </span>
  );
}

function HeadToHead() {
  return (
    <section
      aria-label="Head to head"
      className="w-full rounded-lg border border-dashed bg-muted px-4 py-3.5 text-left text-sm"
    >
      <p className="mb-2.5 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
        Match report · Head to head
      </p>
      <table className="w-full">
        <thead>
          <tr className="text-muted-foreground">
            <th className="pb-1.5 text-left font-normal" scope="col">
              <span className="sr-only">Stat</span>
            </th>
            <th className="pb-1.5 text-right font-normal" scope="col">
              Heerenveen
            </th>
            <th className="pb-1.5 text-right font-normal" scope="col">
              Ajax
            </th>
          </tr>
        </thead>
        <tbody>
          {HEAD_TO_HEAD.map(([stat, heerenveen, ajax]) => (
            <tr key={stat}>
              <th className="py-0.5 pr-3 text-left font-normal text-muted-foreground" scope="row">
                {stat}
              </th>
              <td className="py-0.5 text-right font-medium tabular-nums">{heerenveen}</td>
              <td className="py-0.5 pl-3 text-right font-medium tabular-nums">{ajax}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** An appeal VAR always rejects: a wrong answer is roasted, the right one changes nothing either. */
function Appeal() {
  const [answer, setAnswer] = useState('');
  const [verdict, setVerdict] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (answer.trim() === '') return;
    setVerdict(
      Number(answer.trim()) === 0
        ? 'Correct. Welcome back to reality. Appeal still rejected.'
        : APPEAL_ROASTS[attempts % APPEAL_ROASTS.length],
    );
    setAttempts((n) => n + 1);
    setAnswer('');
  };

  return (
    <form onSubmit={submit} className="w-full text-left text-sm">
      <label htmlFor="appeal" className="mb-1.5 block font-medium">
        Appeal to VAR: how many landstitels has Heerenveen won?
      </label>
      <div className="flex gap-2">
        <Input
          id="appeal"
          inputMode="numeric"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          autoComplete="off"
        />
        <Button type="submit" variant="outline">
          Appeal
        </Button>
      </div>
      {verdict && (
        <p role="status" className="mt-1.5 text-muted-foreground">
          {verdict}
        </p>
      )}
    </form>
  );
}
