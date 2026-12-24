import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { laboratoryApi } from "../../api/services";
import { LaboratoryImage } from "../../components/ui/LaboratoryImage";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export const LaboratoriesPage = () => {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["laboratories"],
    queryFn: laboratoryApi.list,
    staleTime: 60_000
  });

  const filteredLaboratories = useMemo(() => {
    return (data ?? []).filter((laboratory) =>
      `${laboratory.name} ${laboratory.roomCode} ${laboratory.building} ${laboratory.location ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [data, search]);

  return (
    <div>
      <PageHeader
        title="Reserve Laboratory"
        description="Choose a computer laboratory, review its details, and start a reservation request from the available schedules."
      />

      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input
          className="!pl-10"
          aria-label="Search laboratories"
          placeholder="Search by laboratory name, room code, or building"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading laboratories">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-96 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      ) : filteredLaboratories.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredLaboratories.map((laboratory) => (
            <Card key={laboratory.id} className="flex flex-col overflow-hidden !p-0">
              <LaboratoryImage
                src={laboratory.imageUrl}
                roomCode={laboratory.roomCode}
                className="h-44"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold leading-6 text-slate-900">
                      {laboratory.name}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {laboratory.roomCode}, {laboratory.building}
                    </p>
                  </div>
                  <StatusBadge status={laboratory.status} />
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{laboratory.description}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
                  <div>
                    <dt className="text-slate-500">Computers</dt>
                    <dd className="font-semibold text-slate-900">{laboratory.computerCount}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Seats</dt>
                    <dd className="font-semibold text-slate-900">{laboratory.capacity}</dd>
                  </div>
                  {laboratory.custodian ? (
                    <div className="col-span-2">
                      <dt className="text-slate-500">Custodian</dt>
                      <dd className="font-semibold text-slate-900">
                        {laboratory.custodian.firstName} {laboratory.custodian.lastName}
                      </dd>
                    </div>
                  ) : null}
                </dl>
                <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
                  <Link to={`/student/laboratories/${laboratory.id}`}>
                    <Button fullWidth variant="outline">
                      View Schedules
                    </Button>
                  </Link>
                  <Link to={`/student/laboratories/${laboratory.id}/reserve`}>
                    <Button fullWidth>Reserve Now</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No laboratories found"
          description="Try adjusting the search keyword or check back once more laboratory data is available."
        />
      )}
    </div>
  );
};
