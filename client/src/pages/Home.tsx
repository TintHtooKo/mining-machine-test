import { useState, type SyntheticEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/api/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

type MinerType = {
  id: number;
  name: string;
  ip_address: string;
  pool_url: string;
  worker: string;
};

type AddMinerType = {
    name:string;
    ip_address:string;
    pool_url:string;
    worker:string;
}

type UpdateMinerType = {
    id: number;
    pool_url:string;
}


export default function Home() {
    const [name,setName] = useState("")
    const [ipAddress,setIpAddress] = useState("")
    const [poolUrl,setPoolUrl] = useState("")
    const [worker,setWorker] = useState("")
    const [poolDrafts, setPoolDrafts] = useState<Record<number, string>>({})
    const queryClient = useQueryClient()

    const {data:miners = [], isPending:isPendingMiners} = useQuery<MinerType[]>({
        queryKey: ["miners"],
        queryFn: async()=>{
            const res = await api.get("/miners")
            return res.data
        },
        placeholderData:(previousData) => previousData
    })

    const {mutate:addMiner, isPending:isAddingMiner} = useMutation({
        mutationFn:async(miner:AddMinerType)=>{
            const res = await api.post("/miners",miner)
            return res.data
        },
        onSuccess:()=>{
            queryClient.invalidateQueries({queryKey:['miners']})
            toast.success("Miner added successfully")
        },
        onError:(e:any)=>{
        const errors = e.response?.data?.errors
        console.log(e.response)
        if(errors){
            Object.values(errors).forEach((messages)=>{
            ;(messages as string[]).forEach((message)=>{
                toast.error(message)
            })
            })
            return
        }
        toast.error( e.response?.data?.message || "Something went wrong" )
        }
    })

    const handleAddMiner = (e:SyntheticEvent)=>{
        e.preventDefault()
        if(!name || !ipAddress || !poolUrl || !worker){
            toast.error("Please fill all fields")
            return
        }
        addMiner({name, ip_address:ipAddress, pool_url:poolUrl, worker})
    }

    const {mutate:updateMiner, isPending:isUpdatingMiner} = useMutation({
        mutationFn:async(miner:UpdateMinerType)=>{
            const res = await api.patch(`/miners/${miner.id}`, miner)
            return res.data
        },
        onSuccess:()=>{
            queryClient.invalidateQueries({queryKey:['miners']})
            toast.success("Miner updated successfully")
        },
        onError:(e:any)=>{
            const errors = e.response?.data?.errors
            console.log(e.response)
            if(errors){
                Object.values(errors).forEach((messages)=>{
                    ;(messages as string[]).forEach((message)=>{
                        toast.error(message)
                    })
                })
                return
            }
            toast.error( e.response?.data?.message || "Something went wrong" )
        }
    })

    const handleUpdateMiner = (id: number, poolUrl: string) => {
        updateMiner({ id, pool_url: poolUrl })
    }

    return (
        <main className="container mx-auto space-y-6 p-6">
        <header>
            <h1 className="text-2xl font-bold">Mining Dashboard</h1>
            <p className="text-muted-foreground">
            Manage your mining machines and pool settings.
            </p>
        </header>

        <Card>
            <CardHeader>
            <CardTitle>Add Miner</CardTitle>
            </CardHeader>

            <CardContent>
            <form onSubmit={handleAddMiner} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                <Label htmlFor="name">Miner name</Label>
                <Input
                    id="name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                />
                </div>

                <div className="space-y-2">
                <Label htmlFor="ip_address">IP address</Label>
                <Input
                    id="ip_address"
                    value={ipAddress}
                    onChange={e => setIpAddress(e.target.value)}
                    placeholder="192.168.1.10"
                />
                </div>

                <div className="space-y-2">
                <Label htmlFor="pool_url">Pool URL</Label>
                <Input
                    id="pool_url"
                    value={poolUrl}
                    onChange={e => setPoolUrl(e.target.value)}
                    placeholder="stratum+tcp://pool.example.com:3333"
                />
                </div>

                <div className="space-y-2">
                <Label htmlFor="worker">Worker</Label>
                <Input
                    id="worker"
                    value={worker}
                    onChange={e => setWorker(e.target.value)}
                />
                </div>

                <div className="sm:col-span-2">
                <Button type="submit" disabled={isAddingMiner}>
                    {isAddingMiner ? "Adding..." : "Add Miner"}
                </Button>
                </div>
            </form>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
            <CardTitle>Your Miners</CardTitle>
            </CardHeader>

            <CardContent>
            {isPendingMiners ? (
                <p className="text-sm text-muted-foreground">Loading miners...</p>
            ) : miners.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                No miners yet. Add your first miner above.
                </p>
            ) : (
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Worker</TableHead>
                        <TableHead>Pool URL</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                    </TableHeader>

                    <TableBody>
                    {miners.map((miner) => (
                        <TableRow key={miner.id}>
                        <TableCell>{miner.name}</TableCell>
                        <TableCell>{miner.ip_address}</TableCell>
                        <TableCell>{miner.worker}</TableCell>
                        <TableCell className="min-w-64">
                            <Input
                            value={poolDrafts[miner.id] ?? miner.pool_url}
                            onChange={(event) =>
                                setPoolDrafts({
                                ...poolDrafts,
                                [miner.id]: event.target.value,
                                })
                            }
                            aria-label={`Pool URL for ${miner.name}`}
                            />
                        </TableCell>
                        <TableCell className="text-right">
                            <Button
                            size="sm"
                            disabled={isUpdatingMiner || poolDrafts[miner.id] === miner.pool_url}
                            onClick={() => handleUpdateMiner(miner.id, poolDrafts[miner.id] ?? miner.pool_url)}
                            >
                            Save
                            </Button>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
                </div>
            )}
            </CardContent>
        </Card>
        </main>
    );
}