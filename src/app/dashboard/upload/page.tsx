

'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { useAuth } from '@/components/firebase-provider';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Track } from '@/lib/firebase-schema';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { onTrackUploadAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from '@/components/ui/textarea';
import convert from 'xml-js';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Music, Image as ImageIcon, ShieldCheck, Send } from 'lucide-react';
import Image from 'next/image';

const ddexExample = `<?xml version="1.0" encoding="UTF-8"?>
<ern:NewReleaseMessage xmlns:ern="http://ddex.net/xml/ern/382"
                       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                       xsi:schemaLocation="http://ddex.net/xml/ern/382 http://ddex.net/xml/ern/382/release-notification.xsd"
                       MessageSchemaVersionId="382">
    
    <MessageHeader>
        <MessageId>LinkZ-ZacDWatts-TriDTercet-1234567890</MessageId>
        <MessageSender>
            <PartyId>PADPIDA2014022001A</PartyId>
            <PartyName>
                <FullName>LinkZ Platform</FullName>
            </PartyName>
        </MessageSender>
        <MessageRecipient>
            <PartyId>PADPIDA2012011000A</PartyId>
            <PartyName>
                <FullName>Amazon Music</FullName>
            </PartyName>
        </MessageRecipient>
        <MessageCreatedDateTime>2025-10-28T10:00:00Z</MessageCreatedDateTime>
        <MessageControlType>LiveMessage</MessageControlType>
    </MessageHeader>
    
    <PartyList>
        <Party>
            <PartyId>DPID:ZacDWattsDPID001</PartyId>
            <PartyName>
                <FullName>ZacDWatts</FullName>
            </PartyName>
        </Party>
        <Party>
            <PartyId>DPID:ZacDwattsLabel001</PartyId>
            <PartyName>
                <FullName>ZacDwatts</FullName>
            </PartyName>
        </Party>
    </PartyList>

    <ResourceList>
        <SoundRecording>
            <ResourceReference>A01</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00001</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Acrobat Anthems</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>acrobat_anthems.m4a</FileName>
                        <FilePath>audio_files/acrobat_anthems.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A02</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00002</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Dream Team Is In The House</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>dream_team_is_in_the_house.m4a</FileName>
                        <FilePath>audio_files/dream_team_is_in_the_house.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A03</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00003</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Ninja Word Smith</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>ninja_word_smith.m4a</FileName>
                        <FilePath>audio_files/ninja_word_smith.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A04</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00004</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Landing Switch</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>landing_switch.m4a</FileName>
                        <FilePath>audio_files/landing_switch.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A05</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00005</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Future's Present For The Past</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>futures_present_for_the_past.m4a</FileName>
                        <FilePath>audio_files/futures_present_for_the_past.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A06</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00006</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Sk8 Zilla</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>sk8_zilla.m4a</FileName>
                        <FilePath>audio_files/sk8_zilla.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A07</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00007</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Mind Flipping 2.1</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>mind_flipping_2.1.m4a</FileName>
                        <FilePath>audio_files/mind_flipping_2.1.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A08</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00008</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Flip A Rhythm</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>flip_a_rhythm.m4a</FileName>
                        <FilePath>audio_files/flip_a_rhythm.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A09</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00009</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Break Free</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>break_free.m4a</FileName>
                        <FilePath>audio_files/break_free.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <ResourceReference>A10</ResourceReference>
            <Type>MusicalWorkSoundRecording</Type>
            <SoundRecordingId>
                <ISRC>US-LNK-25-00010</ISRC>
            </SoundRecordingId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <Title>
                    <TitleText>Flip A Rhythm Outflow EM</TitleText>
                </Title>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <TechnicalSoundRecordingDetails>
                    <TechnicalResourceDetailsReference>T01</TechnicalResourceDetailsReference>
                    <File>
                        <FileName>flip_a_rhythm_outflow_em.m4a</FileName>
                        <FilePath>audio_files/flip_a_rhythm_outflow_em.m4a</FilePath>
                    </File>
                </TechnicalSoundRecordingDetails>
            </ResourceDetailsByTerritory>
        </SoundRecording>
        <Image>
            <ResourceReference>D01</ResourceReference>
            <Type>FrontCoverImage</Type>
            <ResourceId>
                <ProprietaryId Namespace="ZacDwatts">TRI-D-TERCET-COVER-01</ProprietaryId>
            </ResourceId>
            <ResourceDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <TechnicalImageDetails>
                     <File>
                        <FileName>cover.jpg</FileName>
                        <FilePath>images/cover.jpg</FilePath>
                    </File>
                 </TechnicalImageDetails>
            </ResourceDetailsByTerritory>
        </Image>
    </ResourceList>
    <ReleaseList>
        <Release IsMainRelease="true">
            <ReleaseReference>R01</ReleaseReference>
            <ReleaseType>Album</ReleaseType>
            <ReleaseId>
                <ICPN>197771234567</ICPN>
                <ProprietaryId Namespace="ZacDwatts">TRI-D-TERCET-ALBUM-01</ProprietaryId>
            </ReleaseId>
            <ReleaseDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <DisplayArtist>
                    <PartyName>
                        <FullName>ZacDWatts</FullName>
                    </PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <Title>
                    <TitleText>Tri D Tercet</TitleText>
                    <SubTitle>Album</SubTitle>
                </Title>
                <LabelName>ZacDwatts</LabelName>
                <ReleaseDate>2025-11-15</ReleaseDate>
                <PLine>
                    <Year>2025</Year>
                    <PLineText>(P) 2025 ZacDwatts</PLineText>
                </PLine>
                <CLine>
                    <Year>2025</Year>
                    <CLineText>(C) 2025 ZacDwatts</CLineText>
                </CLine>
                <Genre>
                    <GenreText>Hip-Hop/Rap</GenreText>
                </Genre>
                <ParentalWarningType>Explicit</ParentalWarningType>
                <ResourceGroup>
                    <ResourceGroupContentItem>
                        <SequenceNumber>1</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A01</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>2</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A02</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>3</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A03</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>4</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A04</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>5</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A05</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>6</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A06</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>7</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A07</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>8</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A08</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>9</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A09</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>10</SequenceNumber>
                        <ResourceType>SoundRecording</ResourceType>
                        <ResourceReference>A10</ResourceReference>
                    </ResourceGroupContentItem>
                    <ResourceGroupContentItem>
                        <SequenceNumber>11</SequenceNumber>
                        <ResourceType>Image</ResourceType>
                        <ResourceReference>D01</ResourceReference>
                    </ResourceGroupContentItem>
                </ResourceGroup>
            </ReleaseDetailsByTerritory>
        </Release>
    </ReleaseList>
    <DealList>
        <!-- Deal 1: Standard Worldwide release, excluding US and CA -->
        <ReleaseDeal>
            <DealReleaseReference>R01</DealReleaseReference>
            <Deal>
                <DealTerms>
                    <TerritoryCode>Worldwide</TerritoryCode>
                    <ExcludedTerritoryCode>US</ExcludedTerritoryCode>
                    <ExcludedTerritoryCode>CA</ExcludedTerritoryCode>
                    <ValidityPeriod>
                        <StartDate>2025-11-15</StartDate>
                    </ValidityPeriod>
                    <CommercialModelType>AdvertisementSupportedModel</CommercialModelType>
                    <CommercialModelType>SubscriptionModel</CommercialModelType>
                    <CommercialModelType>PayAsYouGoModel</CommercialModelType>
                </DealTerms>
            </Deal>
        </ReleaseDeal>
        <!-- Deal 2: Pre-order available only in the US, for a limited time -->
        <ReleaseDeal>
            <DealReleaseReference>R01</DealReleaseReference>
            <Deal>
                <DealTerms>
                    <TerritoryCode>US</TerritoryCode>
                    <ValidityPeriod>
                        <StartDate>2025-10-15</StartDate>
                        <EndDate>2025-11-14</EndDate>
                    </ValidityPeriod>
                    <CommercialModelType>PayAsYouGoModel</CommercialModelType>
                    <PriceInformation>
                        <Description>Pre-Order Price</Description>
                        <PriceCode>PRE</PriceCode>
                    </PriceInformation>
                </DealTerms>
            </Deal>
        </ReleaseDeal>
        <!-- Deal 3: Custom Preview for the lead single 'Acrobat Anthems' -->
        <ReleaseDeal>
            <DealReleaseReference>A01</DealReleaseReference>
            <Deal>
                <DealTerms>
                    <TerritoryCode>Worldwide</TerritoryCode>
                    <Usage>
                        <UseType>Preview</UseType>
                    </Usage>
                    <ConsumerDigitalTrackPreview>
                        <StartPoint>PT30S</StartPoint>
                        <Duration>PT30S</Duration>
                    </ConsumerDigitalTrackPreview>
                </DealTerms>
            </Deal>
        </ReleaseDeal>
    </DealList>
</ern:NewReleaseMessage>
`;

const DdexImporter = () => {
    const [xmlInput, setXmlInput] = useState(ddexExample);
    const [parsedData, setParsedData] = useState<any>(null);
    const [isParsing, setIsParsing] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const { toast } = useToast();
    const { user } = useAuth();

    const handleParse = () => {
        setIsParsing(true);
        try {
            // Simulate validation
            if (!xmlInput.includes('<DealList>')) {
                throw new Error('Validation failed: Missing <DealList> section.');
            }
            if (!xmlInput.includes('</ern:NewReleaseMessage>')) {
                 throw new Error('Validation failed: Incomplete XML, missing closing tag.');
            }
            const result = convert.xml2js(xmlInput, { compact: true, spaces: 2 });
            setParsedData(result);
            toast({ title: "DDEX XML Validated", description: "Structure is valid. Please review the release details." });
        } catch (error: any) {
            toast({ variant: 'destructive', title: "XML Parsing & Validation Failed", description: error.message });
            setParsedData(null);
        } finally {
            setIsParsing(false);
        }
    };

    const handleDelivery = async () => {
        if (!parsedData || !user) {
            toast({ variant: 'destructive', title: "Delivery Failed", description: "No validated data or user not logged in." });
            return;
        }
        setIsRegistering(true);
        const tracks = parsedData['ern:NewReleaseMessage'].ResourceList.SoundRecording;
        const artistName = user.displayName || 'Unknown Artist';

        try {
            let registeredCount = 0;
            // Simulate SFTP delivery and then register tracks
            await new Promise(res => setTimeout(res, 1000)); 

            for (const track of (Array.isArray(tracks) ? tracks : [tracks])) {
                const title = track.ResourceDetailsByTerritory.Title.TitleText._text;
                const response = await onTrackUploadAction({
                    artistId: user.uid,
                    artistName: artistName,
                    title: title,
                    storagePath: `ddex_import/tracks/${user.uid}/${title}.wav`,
                    artworkPath: `ddex_import/artwork/${user.uid}/${title}.jpg`,
                });
                if (response.success) {
                    registeredCount++;
                } else {
                    throw new Error(response.error || `Failed to register track: ${title}`);
                }
            }
            toast({ title: "Release Delivered!", description: `SFTP bundle sent and ${registeredCount} tracks registered for processing.` });
            setParsedData(null);
        } catch (error: any) {
             toast({ variant: 'destructive', title: 'Delivery & Registration Failed', description: error.message });
        } finally {
            setIsRegistering(false);
        }
    };

    const release = parsedData?.['ern:NewReleaseMessage']?.ReleaseList?.Release;
    const tracks = parsedData?.['ern:NewReleaseMessage']?.ResourceList?.SoundRecording;
    const image = parsedData?.['ern:NewReleaseMessage']?.ResourceList?.Image;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Import DDEX ERN</CardTitle>
                    <CardDescription>Paste your Electronic Release Notification XML below to validate and deliver your release.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        value={xmlInput}
                        onChange={(e) => setXmlInput(e.target.value)}
                        rows={15}
                        className="font-mono text-xs"
                        placeholder="Paste your DDEX XML here..."
                    />
                    <Button onClick={handleParse} disabled={isParsing || !xmlInput}>
                        {isParsing ? <Icons.spinner className="animate-spin mr-2" /> : <ShieldCheck className="mr-2" />}
                        Parse & Validate
                    </Button>
                </CardContent>
            </Card>

            {parsedData && release && (
                <Card className="animate-in fade-in-50">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                             <div>
                                <CardTitle className="font-headline text-2xl text-primary">Review Release: {release.ReleaseDetailsByTerritory.Title.TitleText._text}</CardTitle>
                                <CardDescription>Artist: {release.ReleaseDetailsByTerritory.DisplayArtist.PartyName.FullName._text} | Status: <Badge variant="outline" className="text-green-400 border-green-400/50">Validated</Badge></CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="font-semibold mb-2">Tracks ({Array.isArray(tracks) ? tracks.length : 1})</h3>
                            <div className="border rounded-md">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ISRC</TableHead>
                                            <TableHead>Title</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(Array.isArray(tracks) ? tracks : [tracks]).map((track: any, index: number) => (
                                            <TableRow key={index}>
                                                <TableCell className="font-mono text-xs">{track.SoundRecordingId.ISRC._text}</TableCell>
                                                <TableCell>{track.ResourceDetailsByTerritory.Title.TitleText._text}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        {image && (
                            <div>
                                <h3 className="font-semibold mb-2">Artwork</h3>
                                <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">{image.Type._text}:</span> {image.ResourceId.ProprietaryId._text}
                                </p>
                            </div>
                        )}
                        
                        <Button onClick={handleDelivery} disabled={isRegistering} className="w-full">
                            {isRegistering ? <Icons.spinner className="animate-spin mr-2" /> : <Send className="mr-2" />}
                            Deliver to DSPs
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};


const ManualUpload = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    const [songTitle, setSongTitle] = useState('');
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [artworkFile, setArtworkFile] = useState<File | null>(null);

    const onAudioDrop = (acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setAudioFile(acceptedFiles[0]);
        }
    };

    const onArtworkDrop = (acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setArtworkFile(acceptedFiles[0]);
        }
    };

    const { getRootProps: getAudioRootProps, getInputProps: getAudioInputProps, isDragActive: isAudioDragActive } = useDropzone({
        onDrop: onAudioDrop,
        accept: { 'audio/*': [] },
        maxFiles: 1,
    });

    const { getRootProps: getArtworkRootProps, getInputProps: getArtworkInputProps, isDragActive: isArtworkDragActive } = useDropzone({
        onDrop: onArtworkDrop,
        accept: { 'image/*': ['.jpeg', '.png', '.jpg'] },
        maxFiles: 1,
    });

     const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !songTitle || !audioFile) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide a song title and an audio file.' });
            return;
        }
        setIsUploading(true);
        try {
            // In a real app, you'd upload audioFile and artworkFile to a storage service
            // and get back URLs. We are simulating this by just passing file names.
            const response = await onTrackUploadAction({
                artistId: user.uid,
                artistName: user.displayName || 'Unknown Artist',
                title: songTitle,
                storagePath: `tracks/${user.uid}/${audioFile.name}`,
                artworkPath: artworkFile ? `artwork/${user.uid}/${artworkFile.name}` : `artwork/${user.uid}/default.jpg`,
            });
            if (response.success) {
                toast({ title: 'Upload Successful!', description: `Track "${songTitle}" is now being processed.` });
                setSongTitle('');
                setAudioFile(null);
                setArtworkFile(null);
            } else {
                throw new Error(response.error || 'Failed to upload track.');
            }
        } catch (error: any) {
             toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        } finally {
            setIsUploading(false);
        }
    }

    return (
         <Card>
            <CardHeader>
            <CardTitle className="font-headline">Upload New Single</CardTitle>
            <CardDescription>
                Provide your music, artwork, and metadata. We'll handle the rest.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <form onSubmit={handleUpload} className="grid gap-6">
                <div className="space-y-2">
                    <Label htmlFor="song-title">Song Title</Label>
                    <Input id="song-title" placeholder="Enter song title" value={songTitle} onChange={(e) => setSongTitle(e.target.value)} required/>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="audio-file">Audio File (WAV, FLAC, MP3)</Label>
                        <div {...getAudioRootProps()} className={`p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isAudioDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                            <input {...getAudioInputProps()} />
                            <UploadCloud className="mx-auto h-10 w-10 text-muted-foreground mb-2" />
                            {audioFile ? (
                                <p className="text-sm text-primary font-medium">{audioFile.name}</p>
                            ) : (
                                <p className="text-sm text-muted-foreground">{isAudioDragActive ? 'Drop the file here...' : 'Drag & drop or click to select'}</p>
                            )}
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="artwork-file">Cover Art (JPG, PNG)</Label>
                         <div {...getArtworkRootProps()} className={`p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors aspect-square flex flex-col justify-center items-center ${isArtworkDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                            <input {...getArtworkInputProps()} />
                            {artworkFile ? (
                                <Image src={URL.createObjectURL(artworkFile)} alt="Artwork preview" width={128} height={128} className="max-h-full w-auto rounded-md" />
                            ) : (
                                <>
                                    <ImageIcon className="mx-auto h-10 w-10 text-muted-foreground mb-2" />
                                    <p className="text-sm text-muted-foreground">{isArtworkDragActive ? 'Drop the image...' : 'Drag & drop or click'}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <Button type="submit" className="w-full md:w-auto" disabled={isUploading}>
                    {isUploading ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.upload className="mr-2 h-4 w-4" />}
                    {isUploading ? 'Processing...' : 'Upload & Analyze'}
                </Button>
            </form>
            </CardContent>
        </Card>
    );
};


const MetadataDisplay = ({ track }: { track: Track }) => {
    if (!track.metadata) {
      return <p className="text-center text-muted-foreground p-8">No metadata available for this track.</p>;
    }
  
    const { coreAnalysis, semanticEnrichment, forwardThinkingLayers, jsonLd, associatedMedia } = track.metadata;
  
    return (
      <ScrollArea className="h-[70vh] pr-6">
        <div className="space-y-6">
          <section>
            <h3 className="text-lg font-semibold font-headline text-primary mb-2">Core Analysis</h3>
            <div className="text-sm space-y-1 bg-muted/50 p-4 rounded-md">
              <p><strong>Content:</strong> {coreAnalysis.content}</p>
              <p><strong>Technical:</strong> {coreAnalysis.technical}</p>
              <p><strong>Structural:</strong> {coreAnalysis.structural}</p>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline text-accent mb-2">Semantic Enrichment</h3>
            <div className="text-sm space-y-2 bg-muted/50 p-4 rounded-md">
              <div>
                <strong>Alternative Titles:</strong>
                <ul className="list-disc list-inside pl-2">
                  {semanticEnrichment.titles.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
              <div>
                <strong>Tags:</strong>
                <div className="flex flex-wrap gap-1 mt-1">
                  {semanticEnrichment.tags.map((t, i) => <Badge key={i} variant="secondary">{t}</Badge>)}
                </div>
              </div>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline mb-2">Forward-Thinking Layers</h3>
             <div className="text-sm space-y-2 bg-muted/50 p-4 rounded-md">
                <p><strong>Accessibility:</strong> {forwardThinkingLayers.accessibility}</p>
                <p><strong>Ethical Provenance:</strong> {forwardThinkingLayers.ethicalProvenance}</p>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline text-primary mb-2">JSON-LD (MusicRecording)</h3>
            <pre className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto">
              <code>{jsonLd}</code>
            </pre>
          </section>

          {associatedMedia && associatedMedia.length > 0 && (
            <section>
                <h3 className="text-lg font-semibold font-headline text-primary mb-2">Associated Media JSON-LD (ImageObject)</h3>
                {associatedMedia.map((media, i) => (
                    <pre key={i} className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto">
                        <code>{media}</code>
                    </pre>
                ))}
            </section>
          )}

        </div>
      </ScrollArea>
    );
};


export default function UploadPage() {
    const { user } = useAuth();
    const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

    const tracksQuery = user && db ? query(
        collection(db, 'tracks'),
        where('artistId', '==', user.uid)
    ) : null;
    const [tracksSnapshot, loadingTracks] = useCollection(tracksQuery);

    const getStatus = (title: string) => {
        if (title.includes('Data Bloom')) return 'Live';
        if (title.includes('mind flipping')) return 'Processing';
        if (title.includes('past now future')) return 'Live';
        if (title.includes('Neon Dreams')) return 'Live';
        if (title.includes('Starlight Echoes')) return 'Processing';
        if (title.includes('Digital Sunset')) return 'Draft';
        return 'Draft';
    }

  return (
    <>
    <div className="space-y-8">
       <Tabs defaultValue="ddex">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="ddex">DDEX Import</TabsTrigger>
                <TabsTrigger value="upload">Manual Upload</TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="mt-6">
                <ManualUpload />
            </TabsContent>
            <TabsContent value="ddex" className="mt-6">
                <DdexImporter />
            </TabsContent>
        </Tabs>

      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">My Music</CardTitle>
          <CardDescription>Manage your uploaded tracks and view their status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Album</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Earnings (30d)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                {loadingTracks && Array.from({length: 3}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                ))}
              {tracksSnapshot?.docs.map((doc) => {
                const track = doc.data() as Track;
                const status = getStatus(track.title);
                return (
                    <TableRow key={doc.id} onClick={() => setSelectedTrack(track as Track)} className="cursor-pointer">
                        <TableCell className="font-medium">{track.title}</TableCell>
                        <TableCell>{track.title.includes('Data Bloom') ? 'Aethelred/Dax Collab' : 'SYNAPTIC STATIC'}</TableCell>
                        <TableCell>
                        <Badge variant={
                            status === 'Live' ? 'default' 
                            : status === 'Processing' ? 'secondary' 
                            : 'outline'
                        }
                        className={
                        status === 'Live' ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                        : status === 'Processing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : ''
                        }
                        >
                        {status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">{status === 'Live' ? '$2,142.00' : '$0.00'}</TableCell>
                    </TableRow>
                )
              })}
              {!loadingTracks && tracksSnapshot?.empty && (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        No tracks uploaded yet.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    <Dialog open={!!selectedTrack} onOpenChange={(open) => !open && setSelectedTrack(null)}>
        <DialogContent className="max-w-3xl">
            <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Metadata for "{selectedTrack?.title}"</DialogTitle>
            <DialogDescription>
                Rich metadata generated by LinkZ AI.
            </DialogDescription>
            </DialogHeader>
            {selectedTrack && <MetadataDisplay track={selectedTrack} />}
        </DialogContent>
    </Dialog>
    </>
  );
}

    